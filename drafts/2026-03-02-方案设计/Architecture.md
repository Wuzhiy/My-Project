# PC Chat Agent - 核心方案设计草稿 (Phase 2)

> **文档说明**: 本文档基于 Phase 1 需求洞察 (文生图、文案优化、多模态附件上传、全局会话时序流) 的 RDD 进行架构设计。包含核心实体数据模型(Data Model)和业务流程编排(Process Design)，遵循《项目规则》规范。

## 一、 实体模型设计 (Data Modeling)

依据 `data-modeler` 规范，提取并建立以下核心业务模型：

### 1. `agents` (预制机器人配置表)
>
> **设计说明**: 存储系统预设的各类AI机器人（如：图像处理专家、资深文案优化师），作为后续会话被关联的模板。

| 字段名 (En) | 字段名 (Cn) | 类型 (Type) | 必填 | 约束/索引 | 枚举/备注 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | 主键 | BigInt | Yes | **PK** | 雪花ID |
| `name` | 机器人名称 | String(64) | Yes | Index | 例如"图像处理Agent" |
| `type` | 能力类型 | TinyInt | Yes | Index | 10: 纯文本处理, 20: 图像生成, 30: 混合多模态 |
| `avatar_url` | 头像连接 | String(255)| No | - | 机器人在左侧列表和右侧气泡中的头像 |
| `prompt` | 系统提示词 | Text | Yes | - | 底层大模型调用的 system_prompt |
| `created_at`| 创建时间 | DateTime | Yes | - | (标准审计字段) |
| `updated_at`| 更新时间 | DateTime | Yes | - | (标准审计字段) |
| `is_deleted`| 软删标志 | Boolean | Yes | - | Default: 0 |
| `version` | 乐观锁版本 | Int | Yes | - | Default: 1 |

### 2. `threads` (用户会话表/聚合根)
>
> **设计说明**: 记录用户发起的一个聊天上下文窗口。由于需求明确“全局混杂，统一按时间流展示”，此处 `thread` 直接与特定的 `agent_id` 强绑定。

| 字段名 (En) | 字段名 (Cn) | 类型 (Type) | 必填 | 约束/索引 | 枚举/备注 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | 主键 | BigInt | Yes | **PK** | 雪花ID |
| `user_id` | 用户ID | BigInt | Yes | **Index** | 归属的当前操作用户 |
| `agent_id` | 机器人ID | BigInt | Yes | Index | 关联 `agents.id` (外键逻辑) |
| `title` | 会话标题 | String(128)| No | - | 默认可取第一句话的摘要 |
| `created_at`| 创建时间 | DateTime | Yes | Index | 用于左侧历史记录的按时间倒序排列 |
| `updated_at`| 最新活跃时间| DateTime | Yes | Index | 每次有新消息时更新此字段，用于置顶展现 |
| `is_deleted`| 软删标志 | Boolean | Yes | - | Default: 0 |
| `version` | 乐观锁版本 | Int | Yes | - | Default: 1 |

### 3. `messages` (消息记录表)
>
> **设计说明**: 依附于 `threads` 的单条对话气泡记录，支持文本与多模态指令。

| 字段名 (En) | 字段名 (Cn) | 类型 (Type) | 必填 | 约束/索引 | 枚举/备注 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | 主键 | BigInt | Yes | **PK** | 雪花ID |
| `thread_id` | 所属会话ID | BigInt | Yes | **Index** | 关联 `threads.id` |
| `role` | 发送方角色 | TinyInt | Yes | - | 1: User (用户), 2: Agent (机器人) |
| `msg_type` | 消息格式 | TinyInt | Yes | - | 10: 纯文本, 20: 包含附件/图片, 30: 包含生成结果 |
| `content` | 消息文本内容| Text | No | - | 用户的输入词，或AI的回复 (Markdown) |
| `status` | 投递生成状态| TinyInt | Yes | Index |针对AI: 1: 排队中, 2: 正在生成, 3: 生成成功, 4: 生成失败 |
| `created_at`| 发送时间 | DateTime | Yes | - | (标准审计字段，用于右侧气泡先后排序) |
| `is_deleted`| 软删标志 | Boolean | Yes | - | 一般不允许物理删除 |
| `version` | 乐观锁版本 | Int | Yes | - | 防止并行发送导致的时序错乱覆盖 |

### 4. `message_attachments` (消息附件表)
>
> **设计说明**: 用于存储用户在右下角上传的商品图片/文档源文件，以及 AI 生成的最终结果图片。

| 字段名 (En) | 字段名 (Cn) | 类型 (Type) | 必填 | 约束/索引 | 枚举/备注 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | 主键 | BigInt | Yes | **PK** | 雪花ID |
| `message_id`| 归属消息ID | BigInt | Yes | **Index** | 关联 `messages.id` |
| `file_type` | 文件分类 | TinyInt | Yes | - | 1: 用户上传源文件, 2: AI生成的输出文件 |
| `file_url` | 存储直链 | String(500)| Yes | - | OSS/CDN的绝对路径下载链接 |
| `file_name` | 原始文件名 | String(255)| No | - | 仅用于 UI 显示 |
| `file_size` | 文件大小 | BigInt | No | - | 单位 byte |
| `created_at`| 创建时间 | DateTime | Yes | - | (标准审计字段) |
| `is_deleted`| 软删标志 | Boolean | Yes | - | Default: 0 |
| `version` | 乐观锁版本 | Int | Yes | - | Default: 1 |

**👉 聚合关系说明**:

- 一个 `Agent` 拥有多个 `Thread`。
- 一个 `Thread` 内部包含多个 `Message` (一问一答)。
- 一个 `Message` 可挂载多个 `Message_Attachment`（例如上传了3张商品底图）。

---

## 二、 核心业务流程编排 (Process Design)

结合 Edge-Case-Detector 提及的“大图片附件长耗时”与“文生图异步慢反馈”问题，我们设计的流程如下（放弃纯粹的 HTTP 阻塞式同步）：

```mermaid
sequenceDiagram
    participant User as 业务人员 (PC端)
    participant FE as React 前端应用
    participant OSS as 云存储 CDN
    participant API as 后端 API
    participant AI as 底层大模型 / GPU集群

    note over User,FE: 阶段一：选择与输入预处理
    User->>FE: 左侧点击 [文案优化Agent] 或 [文生图Agent]
    FE->>API: GET /api/threads (按时间流拉取历史)
    User->>FE: 拖拽/点击上传附件 (商品图或文档)
    FE->>OSS: 直传文件流 (附带进度条 UI)
    OSS-->>FE: HTTP 200 返回持久化 file_url
    User->>FE: 输入文本提示词 && 点击 [发送]

    note over FE,API: 阶段二：异步投递 (防阻塞)
    FE->>FE: 界面立即渲染用户的 Message 气泡 (含图片缩略图)
    FE->>API: POST /api/messages (含 text + file_url 数组)
    API->>API: 写入 DB，构建关联 `message_attachments`
    API-->>FE: 返回 msg_task_id && status=1 (排队中)
    FE->>FE: 界面立刻渲染一行机器人的 Loading 气泡 ("正在处理中...")

    note over API,AI: 阶段三：AI 处理与前端轮询 (轮询/SSE)
    API->>AI: 发动后台异步 RPC 调用大模型开始生图/润色
    loop 前端轮询状态 (每 3 秒 / 或长连接 SSE 监听)
        FE->>API: GET /api/messages/{msg_task_id}/status
        alt 进行中
            API-->>FE: status=2 (正在生成中)
            FE->>FE: 保持 Loading/Cursor 动画
        else 生成成功
            API-->>FE: status=3 (成功，携带生成的 content 或 新 file_url)
            FE->>FE: 销毁 Loading，渲染出完整的图片卡片或打字机文本
        else 生成失败/合规拦截
            API-->>FE: status=4 (失败，原因: 包含违禁词)
            FE->>FE: 气泡变红，显示警告 Icon
        end
    end
```

## 三、 深度风险探测报告回顾 (Edge Cases)

| 风险维度       | 场景描述 (Scenario)                        | 风险等级          | 解决方案 (Solution implemented in Architecture) |
| :------------- | :----------------------------------------- | :---------------- | :------------------------------------------------------- |
| **持久化一致性**| AI响应一半时刷新前端页面，进度是否丢失？    | **P0 (Critical)** | **流程已覆盖**: 因为采用了异步轮询机制，刷新页面时，前端调接口依旧会查出这条正在生成的 Message `status=2`，进而重新挂载轮询侦听器，不会断层。 |
| **并发与重复** | 用户卡顿时疯狂点击发送按钮   | **P1 (High)**     | 前端限制“同一Thread在上一条消息为 status 1或2 时，禁用发送按钮”；后端基于 user_id+前端生成的 UUID 作为幂等键(Idempotency Key)拒绝重复写入。 |
| **网络与性能** | 一次性拉取所有历史会话导致的页面卡顿和内存吃紧 | **P1 (High)**     | RDD中定义的“全局时间流”需要做**虚拟滚动** (Virtual Scroll) 或上拉加载分页 (Offset / Cursor Base Pagination)。不能一次性全量加载。 |
| **时态回环** | 左侧点历史记录，导致右侧错把昨天的话题文案发给了今天的机器人 | **P1 (High)** | DB设计中在 `threads` 层面已经强绑定了 `agent_id`。如果用户选中一条历史 Thread 且再次发送，后端服务将强制根据该 Thread 记录所属的 Agent 进行路由，前端无需重新分配。 |
