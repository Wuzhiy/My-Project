# 【功能增强】shopee 和 TikTok Listing 预售状态识别及库存同步逻辑优化

# 基本信息

## 1.1 基本信息

| 需求编号 | #7906 【功能增强】shopee 和 TikTok Listing 预售状态识别及库存同步逻辑优化<br>[https://ones.cn/project/#/team/2hBe4VJj/task/F9ERWgvaMHC9N6Cr](https://ones.cn/project/#/team/2hBe4VJj/task/F9ERWgvaMHC9N6Cr) |
| --- | --- |
| 参考需求 |  |
| 开发类型 | 功能增强 |
| 系统模块 |  |
| 产品负责人 | 吴志颖 |
| 开发负责人 |  |

## 1.2 更新记录

| 更新日期 | 更新人员 | 简要说明 |
| --- | --- | --- |
| 2026-02-03 14:16 | 吴志颖 |  |

# 需求场景

需求人：乐丹、道道

需求场景：

目前运营在平台店铺标记 SKU 为预售时，中台如果开启了自动同步库存至店铺的功能，系统无法区分现货与预售商品，导致预售商品的库存被错误同步（被覆盖），需要在抓取/更新时增加识别逻辑。

销售平台： **TikTok、TikTok 全球**

期望结果：

**中台抓取或者更新 listing 时，自动识别该 listing 是否是预售，****如果 SKU 标记为“预售”，则该 SKU 不执行库存同步任务****，并且在中台刊登页面展示哪些 listing 为预售，方便进行筛选。**

**注意：****listing 是否为预售通过平台接口返回的字段判断。**

:::
shopee 的预售字段为：**is\_pre\_order**

TikTok、TikTok 全球的预售字段为：**pre\_sale**
:::

# 业务流程

# 功能清单及描述

## 变更 shopee 和 TikTok 的拉取方式

shopee和tiktok原来同步listing信息变动是通过拉取的方式，每次执行都会全量更新listing耗时非常久。需要改成通知的方式，listing出现变动后通知我们，我们只拉取有变动的listing

1.  TikTok 推荐订阅**(15) Product information change**
    
2.  **shopee 是否有推送需要调研。**
    

## shopee

| 需求 | 详细说明 |
| --- | --- |
| 核对一下中台显示的预售是否为平台给的预售（**is\_pre\_order**） | ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/Lk3lbmbN83zy6Om9/img/f680fd94-18eb-4d9a-b454-f16b87f3c5ea.png) |
| 中台所有 listing 的库存同步状态默认应该是【同步】 | 现在所有 listing 的库存同步状态都是【不同步】，是有问题的，可能导致 listing 预售变更为现货时，导致 listing 还是无法自动同步库存。 |
| Shopee listing 为【预售】**或者** 库存同步状态为【不同步】时，该 SKU 不执行库存同步任务。 | 目前貌似有该逻辑，技术需要核对是否正常，客户反馈有时候会出现是预售的还会自动同步库存<br>1.  预售&库存状态为【不同步】=不同步库存<br>    <br>2.  预售&库存状态为【同步】=不同步库存<br>    <br>3.  正常&库存状态为【不同步】=不同步库存<br>    <br>4.  正常&库存状态为【同步】=同步库存 |
| 列表字段【是否预售】更改为【库存同步状态】，枚举值：同步、不同步<br>【库存同步状态】查询条件失效，选择【同步】，查询出来的 listing 是不同步的 listing，需要修复。 | ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/Lk3lbmbN83zy6Om9/img/c621ff33-5ee5-42da-98c6-66063a72afb0.png) |
| 中台 SKU 净库存可用天数>5 时，自动调整预售链接为正常售卖，正常同步库存。<br>注意：虾皮预售标记为 SPU 形式标记，如果 SPU 下有一个 SKU 不满足条件，即整个 SPU 都不调整为正常。 | 1.  该功能需要做成功参数配置，配置项包括：销售组织、销售平台、净库存可用天数大于 X<br>    <br>2.  净库存可用天数算法：净库存➗近 5 天的日均销量 = 净库存可用天数。 |

## TikTok

平台：TikTok、TikTok 全球

| 需求 | 详细说明 |
| --- | --- |
| 核对 listing 抓取和更新机制 | 技术需要核对目前中台TikTok、TikTok 全球平台 listing 抓取和更新的频率和机制，防止出现第一次抓取到 listing 后再也不更新 listing 的情况。<br>如果不更新 listing 的话需要对接该功能 |
| 中台抓取或者更新 listing 时，如果 SKU 标记为“预售”，则该 SKU 不执行库存同步任务 | 1.  触发时机：中台抓取或更新 Listing 详情时。<br>    <br>2.  识别规则：读取平台接口字段，判断是否为预售<br>    <br>    1.  TikTok、TikTok 全球的预售字段为：[**pre\_sale**](https://partner.tiktokshop.com/docv2/page/get-product-202309)<br>        <br>3.  库存同步保护：如果 SKU 识别为“预售”，则该 SKU 不执行库存同步任务。 |
| 1.  TikTok 、TikTok 全球刊登 - 批量更新中**新增**【标记预售】，更改为如图弹窗，逻辑与 shopee 一致。<br>    <br>2.  TikTok 刊登 - 批量更新中原【标记预售】的逻辑去掉，不使用。<br>    <br>注意：预售的发货天数只允许设置 【**3<X<30】** 天<br>接口调用 TikTok 的【[Partial Edit Product](https://partner.tiktokshop.com/docv2/page/partial-edit-product-202509)】 | ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/Lk3lbmbN83zy6Om9/img/7d2de70f-126f-4706-83d8-f37bb269e1e4.png) |
| TikTok 、TikTok 全球刊登页面新增【预售】标识 | ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/Lk3lbmbN83zy6Om9/img/00841867-fa68-4abb-a0e1-5f51a4d03f3e.png)<br>当识别到该 listing 为预售时，如图打上预售标识。 |
| TikTok 、TikTok 全球刊登页面的查询条件新增【是否为预售】 | ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/Lk3lbmbN83zy6Om9/img/6026977c-2bb7-479c-94ed-48d322091170.png)<br>可以根据此查询条件筛选 listing 是具有预售标识。 |

# 数据字典

# 原型