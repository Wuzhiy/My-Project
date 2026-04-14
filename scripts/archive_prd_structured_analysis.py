#!/usr/bin/env python3
from __future__ import annotations

import re
from collections import Counter
from datetime import datetime
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ARCHIVE_DIR = ROOT / "outputs" / "archive"
OUTPUT_FILE = ROOT / "analysis" / "archive" / "PRD归档结构化分析.md"

SYSTEM_KEYWORDS = [
    "中台",
    "ERP",
    "WMS",
    "SCM",
    "OMS",
    "BI",
    "AI助理",
    "Amazon",
    "AMAZON",
    "TEMU",
    "TikTok",
    "Tiktok",
    "Shopee",
    "SHOPIFY",
    "Shopify",
    "Lazada",
    "SHEIN",
    "Wayfair",
    "沃尔玛",
    "1688",
    "FlashSCM",
    "Flashfulfillment",
    "FLASH",
    "UNIUNI",
    "ZDAUSPS",
    "SWIFTX",
    "GOFO",
    "EPR",
    "VAT",
    "STA",
    "FBA",
    "POD",
    "雅仓",
    "万邑通",
    "道道",
    "智慧芽",
    "易可达",
    "运去哪",
    "虾皮",
    "美克多",
]

BACKGROUND_KEYS = [
    "需求场景",
    "背景与目标",
    "需求背景与目标",
    "业务背景与目标",
    "背景",
]

FLOW_KEYS = ["业务流程", "业务交互流程", "流程"]
FEATURE_KEYS = ["功能清单及描述", "方案设计", "功能清单", "业务规则", "接口", "API"]

SENSITIVE_LINE_KEYS = ("账号", "密码", "key", "Key", "KEY", "token", "Token", "secret", "Secret", "MCHID")
AI_KEYS = ["AI助理", "系统-AI", "中台AI", "中台ai", "大模型", "Prompt", "提示词", "文案", "抠图", "换背景", "换场景", "内容生成"]


def read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def strip_sensitive_lines(text: str) -> str:
    kept = []
    for line in text.splitlines():
        if any(key in line for key in SENSITIVE_LINE_KEYS):
            continue
        kept.append(line)
    return "\n".join(kept)


def clean_inline_markup(text: str) -> str:
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", text)
    text = re.sub(r"https?://\S+", "", text)
    text = re.sub(r"`{1,3}", "", text)
    text = re.sub(r"\*{1,3}", "", text)
    text = re.sub(r"_{1,3}", "", text)
    text = re.sub(r"<br\s*/?>", "；", text, flags=re.I)
    text = text.replace("\u00a0", " ")
    text = text.replace("\u200b", "")
    text = text.replace("\x01", "")
    return text


def normalize_spaces(text: str) -> str:
    text = clean_inline_markup(text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def title_from_text(text: str, path: Path) -> str:
    for line in text.splitlines():
        line = line.strip()
        if line.startswith("# "):
            return line[2:].strip()
    return re.sub(r"-20\d{6,8}$", "", path.stem).strip()


def parse_sections(text: str) -> dict[str, str]:
    sections: dict[str, list[str]] = {}
    current = "__root__"
    sections[current] = []

    for raw_line in text.splitlines():
        line = raw_line.rstrip()
        match = re.match(r"^(#{1,6})\s+(.*)$", line.strip())
        if match:
            current = match.group(2).strip()
            sections.setdefault(current, [])
            continue
        sections.setdefault(current, []).append(line)

    return {name: normalize_spaces("\n".join(lines)) for name, lines in sections.items()}


def match_sections(sections: dict[str, str], keys: list[str]) -> str:
    parts = []
    for name, content in sections.items():
        if name == "__root__":
            continue
        if any(key in name for key in keys) and content:
            parts.append(content)
    return "\n\n".join(parts).strip()


def parse_two_col_tables(text: str) -> dict[str, str]:
    result: dict[str, str] = {}
    for line in text.splitlines():
        if not line.strip().startswith("|"):
            continue
        cells = [normalize_spaces(cell) for cell in line.strip().strip("|").split("|")]
        if len(cells) < 2:
            continue
        key = cells[0]
        value = cells[1]
        if key in {"---", "字段", "更新日期"}:
            continue
        if not key or not value:
            continue
        if re.fullmatch(r"-+", key):
            continue
        result.setdefault(key, value)
    return result


def extract_dates(text: str) -> list[datetime]:
    dates = []
    for raw in re.findall(r"20\d{2}[-/]\d{1,2}[-/]\d{1,2}", text):
        try:
            dates.append(datetime.strptime(raw.replace("/", "-"), "%Y-%m-%d"))
        except ValueError:
            continue
    unique = sorted({dt.date(): dt for dt in dates}.values(), key=lambda x: x.date())
    return unique


def pick_sentences(text: str, limit: int = 2) -> list[str]:
    text = normalize_spaces(text)
    text = text.replace("|", " ")
    raw_parts = re.split(r"[。！？\n]", text)
    chosen = []
    for part in raw_parts:
        sentence = re.sub(r"\s+", " ", part).strip(" -:：;；")
        if len(sentence) < 10:
            continue
        if sentence.startswith("http"):
            continue
        if any(key in sentence for key in SENSITIVE_LINE_KEYS):
            continue
        if sentence not in chosen:
            chosen.append(sentence)
        if len(chosen) >= limit:
            break
    return chosen


def first_non_empty(*parts: str) -> str:
    for part in parts:
        if part and part.strip():
            return part.strip()
    return ""


def infer_roles(title: str, text: str) -> list[str]:
    haystack = f"{title}\n{text}"
    rules = [
        (AI_KEYS, "电商运营、内容设计和商家用户，日常处理商品图片、文案优化与内容生成"),
        (["Listing", "刊登", "商品", "店铺", "预售"], "商品运营、平台运营和店铺运营人员，日常做商品维护、刊登、库存同步和上架管理"),
        (["仓储", "仓库", "库位", "拣货", "装箱", "换标", "入库", "出库", "调拨"], "仓库作业人员、仓储运营、仓配管理人员，日常处理入库、出库、调拨、拣货、换标等仓内作业"),
        (["物流", "承运商", "面单", "跟踪号", "派单", "尾程"], "物流运营、物流配置人员，日常维护物流产品、承运商、面单与派单规则"),
        (["采购", "供应商", "排款"], "采购与供应链人员，日常处理采购下单、供应商协同、付款与到货跟踪"),
        (["BI", "报表", "看板", "统计"], "运营管理、数据分析和业务负责人，日常查看经营数据、报表和指标变化"),
        (["财务", "对账", "VAT", "发票", "银行", "账单"], "财务、税务和结算人员，日常处理账单、对账、税务与资金信息维护"),
        (["我的公司", "账号", "第三方应用", "手机"], "系统管理员、组织管理员和内部员工，日常维护组织资料、账号信息和系统配置"),
    ]
    roles = [value for keys, value in rules if any(key in haystack for key in keys)]
    if not roles:
        roles.append("对应模块的业务操作人员与后台配置人员，日常围绕该模块完成单据处理、配置维护和异常跟进")
    return roles[:3]


def infer_value(title: str, text: str) -> str:
    haystack = f"{title}\n{text}"
    if any(key in haystack for key in AI_KEYS):
        return "价值主要在于把内容生产能力产品化，缩短图片处理和文案生成时间，并提高内容产出的一致性。"
    if any(key in haystack for key in ["BI", "报表", "看板", "统计"]):
        return "价值主要在于补齐经营数据口径与分析视角，让管理和运营决策有统一、可追踪的数据依据。"
    if any(key in haystack for key in ["对接", "API", "接口", "承运商", "仓库"]):
        return "价值主要在于把外部平台或第三方仓配能力纳入中台统一流程，减少人工跨系统操作与状态不同步问题。"
    if any(key in haystack for key in ["自动", "批量", "同步", "刷新", "计算", "识别"]):
        return "价值主要在于提升自动化水平，减少重复人工操作，降低漏处理和误操作概率。"
    if any(key in haystack for key in ["配置", "规则", "字段", "详情", "重构"]):
        return "价值主要在于规范主数据和业务规则，减少因字段不一致、配置不统一带来的流程损耗。"
    return "价值主要在于修补现有流程中的关键断点，让业务处理更稳定、可控，并支持后续规模化扩展。"


def infer_scope(title: str, text: str, metadata: dict[str, str]) -> str:
    module = metadata.get("系统模块", "").strip()
    module = "" if module in {"", "无", "-"} else module
    path_match = re.search(r"功能路径[:：]\s*([^\n]+)", text)
    path_text = path_match.group(1).strip() if path_match else ""
    scope_hint = "、".join(item for item in [module, path_text] if item)

    haystack = f"{title}\n{text}\n{scope_hint}"
    title_hint = f"{title}\n{scope_hint}"
    if any(key in haystack for key in AI_KEYS):
        base = "定位在 AI 内容生成链路，主要服务图片处理和电商文案生产。"
    elif any(key in title_hint for key in ["BI", "报表", "看板", "统计"]) or any(key in haystack for key in ["BI", "报表", "看板", "统计"]):
        base = "定位在经营分析链路，主要为内部管理和运营提供数据视图与统计能力。"
    elif any(key in title_hint for key in ["仓储", "仓库", "SCM", "入库", "出库", "调拨"]) or any(key in haystack for key in ["仓储", "仓库", "SCM", "入库", "出库", "调拨"]):
        base = "定位在仓储/仓配链路，主要服务仓内作业、仓库对接或仓储配置。"
    elif any(key in title_hint for key in ["物流", "承运商", "面单", "跟踪号"]) or any(key in haystack for key in ["物流", "承运商", "面单", "跟踪号"]):
        base = "定位在物流履约链路，主要处理派单、面单、承运商配置和物流状态同步。"
    elif any(key in title_hint for key in ["Listing", "刊登", "商品", "店铺"]) or any(key in haystack for key in ["Listing", "刊登", "商品", "店铺"]):
        base = "定位在商品与平台运营链路，主要处理刊登、商品资料、库存同步和平台规则适配。"
    elif any(key in title_hint for key in ["采购", "供应商"]) or any(key in haystack for key in ["采购", "供应商"]):
        base = "定位在采购供应链链路，主要处理采购订单、供应商协同和采购分析。"
    else:
        base = "定位在 ERP/中台内部能力增强，服务特定模块的流程补齐和效率优化。"

    if scope_hint:
        return f"{base} 文档中还能看到模块入口或归属：{scope_hint}。"
    return base


def detect_systems(text: str) -> list[str]:
    normalized = normalize_spaces(text)
    systems = []
    seen = set()
    for keyword in SYSTEM_KEYWORDS:
        token = keyword.lower()
        if keyword in normalized and token not in seen:
            systems.append(keyword)
            seen.add(token)
    path_match = re.search(r"功能路径[:：]\s*([^\n]+)", text)
    if path_match:
        path_text = re.sub(r"\s+", "", path_match.group(1))
        if path_text not in systems:
            systems.append(path_text)
    return systems[:8]


def infer_upstream_downstream(title: str, text: str) -> str:
    haystack = f"{title}\n{text}"
    if any(key in haystack for key in ["对接", "承运商", "面单", "跟踪号", "派单"]):
        return "从业务链路判断，上游通常是中台销售订单/物流产品配置，下游是承运商、第三方仓或电商平台接口。"
    if any(key in haystack for key in ["仓储", "仓库", "入库", "出库", "调拨", "换标"]):
        return "从业务链路判断，上游通常是采购单、调拨单或销售订单，下游是仓库执行、库存结果和履约状态回传。"
    if any(key in haystack for key in ["BI", "报表", "分析", "看板"]):
        return "从业务链路判断，上游是业务单据和主数据，下游是报表、看板和管理决策。"
    if any(key in haystack for key in ["AI", "文案", "图片"]):
        return "从业务链路判断，上游是商品素材、图片和文案输入，下游是运营发布、内容使用和投放转化。"
    return "从业务链路判断，上游多为基础资料和业务单据，下游多为执行结果、报表口径或外部系统回传。"


def extract_metrics(text: str) -> list[str]:
    metrics = []
    patterns = [
        r"\d+\s*分钟",
        r"\d+\s*天",
        r"\d+\s*人",
        r"\d+\s*家",
        r"\d+\s*个",
        r"\d+\s*单",
        r"\d+\s*%",
    ]
    for pattern in patterns:
        for match in re.findall(pattern, text):
            if match not in metrics:
                metrics.append(match)
    return metrics[:5]


def summarize_background(title: str, background_text: str, feature_text: str) -> tuple[str, str]:
    facts = pick_sentences(first_non_empty(background_text, feature_text), limit=2)
    if facts:
        fact_text = "；".join(facts) + "。"
    else:
        fact_text = f"文档标题指向的主题是“{title}”，但背景描述较少，更多是功能改动说明。"

    haystack = f"{title}\n{background_text}\n{feature_text}"
    if any(key in haystack for key in AI_KEYS):
        analysis = "可以看出这是在原有电商运营流程上增加智能生产能力，核心目标是把高频内容工作从手工处理变成工具化输出。"
    elif "原先" in haystack or "之前" in haystack or "原任务" in haystack:
        analysis = "可以看出这是在已有能力基础上的补洞或扩面，核心矛盾是旧方案覆盖范围不够、规则不统一或存在人工兜底。"
    elif any(key in haystack for key in ["对接", "接口", "API"]):
        analysis = "这类需求通常由业务拓展或履约链路新增合作方触发，本质是在既有 ERP/中台能力上接入新的外部节点。"
    else:
        analysis = "可以看出这是围绕现有业务链路做的增量建设，目的是修复流程断点、补齐规则或提升处理效率。"
    return fact_text, analysis


def summarize_users(title: str, text: str) -> tuple[str, str]:
    team_matches = re.findall(r"([\u4e00-\u9fa5A-Za-z0-9]+团队)", text)
    fact = f"文档直接点名的使用团队：{'、'.join(dict.fromkeys(team_matches))}。" if team_matches else "文档没有明确列出用户部门，需要结合模块名称和操作场景判断。"
    roles = infer_roles(title, text)
    analysis = "结合模块主题，目标用户可归纳为：" + "；".join(roles) + "。"
    return fact, analysis


def summarize_value(title: str, background_text: str, feature_text: str) -> tuple[str, str]:
    source = first_non_empty(background_text, feature_text, title)
    facts = pick_sentences(source, limit=2)
    fact = "；".join(facts) + "。" if facts else "未直接给出量化收益，更多是从问题和功能改动侧说明价值。"
    return fact, infer_value(title, source)


def summarize_scope(title: str, text: str, metadata: dict[str, str]) -> tuple[str, str]:
    module = metadata.get("系统模块", "").strip()
    path_match = re.search(r"功能路径[:：]\s*([^\n]+)", text)
    path_text = path_match.group(1).strip() if path_match else "文档未提供具体菜单路径"
    fact = f"标题聚焦“{title}”；系统模块：{module or '文档未提供'}；功能路径：{path_text}。"
    return fact, infer_scope(title, text, metadata)


def summarize_systems(title: str, text: str) -> tuple[str, str]:
    systems = detect_systems(text)
    fact = f"文中明确出现的系统/平台/对象包括：{'、'.join(systems)}。" if systems else "文档没有系统清单，需要从业务上下文推断。"
    return fact, infer_upstream_downstream(title, text)


def summarize_details(text: str, metadata: dict[str, str]) -> tuple[str, str]:
    detail_parts = []
    for key in ["需求编号", "开发类型", "产品负责人", "开发负责人", "版本", "编写人", "创建时间"]:
        value = metadata.get(key)
        if value:
            detail_parts.append(f"{key}：{value}")
    fact = "；".join(detail_parts) + "。" if detail_parts else "仅保留了功能说明，缺少明确的人力和规模信息。"
    metrics = extract_metrics(text)
    if metrics:
        detail_hint = f"可见的定量线索包括：{'、'.join(metrics)}。"
    else:
        detail_hint = "研发人数、服务用户规模、服务对象数量、单量级别基本未写，需要后补。"
    return fact, detail_hint


def summarize_iteration(dates: list[datetime]) -> str:
    if len(dates) >= 2:
        start = dates[0].strftime("%Y-%m-%d")
        end = dates[-1].strftime("%Y-%m-%d")
        span = (dates[-1].date() - dates[0].date()).days
        return f"文档记录最早时间为 {start}，最晚时间为 {end}，至少覆盖 {span} 天的迭代或版本维护周期。"
    if len(dates) == 1:
        return f"文档至少在 {dates[0].strftime('%Y-%m-%d')} 形成或更新过一个版本，实际开发周期未写明。"
    return "文档未记录明确的创建/迭代时间。"


def summarize_difficulty(title: str, text: str) -> str:
    haystack = f"{title}\n{text}"
    if any(key in haystack for key in AI_KEYS):
        return "难点大概率在 Prompt 模板抽象、输入校验和模型结果稳定性控制，解决关键是把变量、规则和异常场景前置结构化。"
    if any(key in haystack for key in ["对接", "API", "接口", "承运商", "仓库"]):
        return "难点大概率在外部接口字段映射、状态同步、异常重试和多系统口径一致性。可行解法是先固化字段映射与状态机，再补齐日志和兜底任务。"
    if any(key in haystack for key in ["规则", "配置", "字段", "同步"]):
        return "难点大概率在规则兼容和历史数据兼容，需要兼顾旧配置、批量处理和异常数据清洗。"
    if any(key in haystack for key in ["BI", "报表", "看板", "统计"]):
        return "难点大概率在指标口径定义和多来源数据对齐，解决关键是先统一统计口径，再做报表展示。"
    return "难点大概率在跨角色协同和业务细节收敛，解决关键是把场景、规则和边界条件写实写全。"


def summarize_review(title: str, text: str) -> str:
    haystack = f"{title}\n{text}"
    if any(key in haystack for key in ["优化", "增强"]):
        return "从这些需求可以看出，很多价值不来自“大而全”的重做，而来自对旧流程高频痛点的持续修补和规则收束。"
    if any(key in haystack for key in ["对接", "承运商", "仓库"]):
        return "这类项目复盘重点应放在接入标准化能力是否沉淀下来，避免每接一家合作方就重新走一遍定制开发。"
    if any(key in haystack for key in ["BI", "报表"]):
        return "这类项目复盘重点应放在指标口径是否真正达成一致，否则报表上线后仍会反复返工。"
    return "这类项目复盘重点应放在问题抽象是否足够通用，是否为后续相似需求留下了可复用的配置、规则和流程。"


def classify_title(title: str) -> str:
    if "功能新增" in title:
        return "功能新增"
    if "功能优化" in title:
        return "功能优化"
    if "功能增强" in title:
        return "功能增强"
    if "对接" in title:
        return "系统对接"
    return "其他"


def build_entry(path: Path) -> str:
    raw_text = read_text(path)
    safe_text = strip_sensitive_lines(raw_text)
    analysis_text = normalize_spaces(safe_text)
    title = title_from_text(safe_text, path)
    sections = parse_sections(safe_text)
    metadata = parse_two_col_tables(safe_text)
    background_text = match_sections(sections, BACKGROUND_KEYS)
    feature_text = match_sections(sections, FEATURE_KEYS)
    flow_text = match_sections(sections, FLOW_KEYS)
    dates = extract_dates(safe_text)

    bg_fact, bg_analysis = summarize_background(title, background_text, feature_text)
    user_fact, user_analysis = summarize_users(title, analysis_text)
    value_fact, value_analysis = summarize_value(title, background_text, feature_text)
    scope_fact, scope_analysis = summarize_scope(title, analysis_text, metadata)
    sys_fact, sys_analysis = summarize_systems(title, analysis_text)
    detail_fact, detail_analysis = summarize_details(analysis_text, metadata)

    flow_hint = ""
    flow_sentences = pick_sentences(flow_text, limit=1)
    if flow_sentences:
        flow_hint = f" 文档中的流程线索：{flow_sentences[0]}。"

    lines = [
        f"## {title}",
        f"- 来源文件：`{path.relative_to(ROOT)}`",
        "",
        "### 1. 业务背景",
        f"- 文档事实：{bg_fact}",
        f"- 分析补充：{bg_analysis}",
        "",
        "### 2. 项目的用户是谁",
        f"- 文档事实：{user_fact}",
        f"- 分析补充：{user_analysis}",
        "",
        "### 3. 项目的价值是什么",
        f"- 文档事实：{value_fact}",
        f"- 分析补充：{value_analysis}",
        "",
        "### 4. 项目的范围和定位是什么",
        f"- 文档事实：{scope_fact}",
        f"- 分析补充：{scope_analysis}",
        "",
        "### 5. 涉及到什么系统",
        f"- 文档事实：{sys_fact}",
        f"- 分析补充：{sys_analysis}{flow_hint}",
        "",
        "### 6. 项目的一些细节数据",
        f"- 文档事实：{detail_fact}",
        f"- 分析补充：{detail_analysis}",
        "",
        "### 7. 其他补充",
        f"1. 迭代时间：{summarize_iteration(dates)}",
        "2. 单据量/收益：文档大多没有明确给出单量、收益或节省成本数据，这一项需要结合上线后的业务报表补充。",
        f"3. 项目难度：{summarize_difficulty(title, analysis_text)}",
        f"4. 复盘总结：{summarize_review(title, analysis_text)}",
        "",
    ]
    return "\n".join(lines)


def build_overview(paths: list[Path]) -> str:
    titles = [title_from_text(strip_sensitive_lines(read_text(path)), path) for path in paths]
    counter = Counter(classify_title(title) for title in titles)
    lines = [
        "# Archive PRD 结构化分析",
        "",
        "## 说明",
        "- 本文对 `outputs/archive/` 下的历史 PRD 逐篇做统一模板分析。",
        "- 输出分为“文档事实”和“分析补充”两层，便于区分原文信息与推断。",
        "- 原文未提供的人力、收益、单量、服务规模等信息，统一标记为待补充。",
        "- 为避免泄露风险，账号、密码、密钥等敏感信息已过滤，不在分析文档中复述。",
        "",
        "## 概览",
        f"- 归档 PRD 总数：{len(paths)}",
        f"- 分类统计：{'；'.join(f'{key} {value} 篇' for key, value in sorted(counter.items()))}",
        "- 共性观察：大多数文档能说明需求场景和功能改动，但对量化价值、用户规模、研发投入和复盘数据记录不足。",
        "",
    ]
    return "\n".join(lines)


def main() -> None:
    paths = sorted(ARCHIVE_DIR.glob("*.md"))
    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    content_parts = [build_overview(paths)]
    for path in paths:
        content_parts.append(build_entry(path))

    OUTPUT_FILE.write_text("\n".join(content_parts).rstrip() + "\n", encoding="utf-8")
    print(f"Generated {OUTPUT_FILE.relative_to(ROOT)} for {len(paths)} files.")


if __name__ == "__main__":
    main()
