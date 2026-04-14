# 【功能增强】Listing 刊登—TEMU 半托管接口更新

# 基本信息

## 1.1 基本信息

| 需求编号 | #5738 【功能增强】TEMU半托管刊登优化<br>[https://ones.cn/project/#/team/2hBe4VJj/task/DewNQcg2WmKcehSb](https://ones.cn/project/#/team/2hBe4VJj/task/DewNQcg2WmKcehSb) |
| --- | --- |
| 参考需求 |  |
| 开发类型 | 功能增强 |
| 系统模块 |  |
| 产品负责人 | 吴志颖 |
| 开发负责人 |  |

## 1.2 更新记录

| 更新日期 | 更新人员 | 简要说明 |
| --- | --- | --- |
| 2025-07-11 15:08 | 吴志颖 |  |

# 需求场景

Listing 刊登—TEMU 半托管接口更新。

# 业务流程

# 功能清单及描述

接口文档地址：https://seller.kuajingmaihuo.com/sop/view/750197804480663142#MwT6Ha

| 更新接口 | 处理逻辑说明 |
| --- | --- |
| 1.   上传货品（bg.goods.add）接口字段：region2Id（二级区域地址ID），当region1ShortName为CN时，必传枚举值。<br>    <br>2.  枚举值接口地址：[https://seller.kuajingmaihuo.com/sop/view/735407268315104853](https://seller.kuajingmaihuo.com/sop/view/735407268315104853)<br>    <br>3.  ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/3M0OzeZV032W6qze/img/fdce7bbe-b710-435d-be6f-6ea8942a8601.png) | ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/3M0OzeZV032W6qze/img/23f202c5-3890-459d-b5eb-8f63b9bea96c.png)<br>1.  当【产地】选中【中国】时，新增二级区域选项。<br>    <br>2.  二级区域：下拉单选，枚举值来自接口。 |
| 1.  ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/3M0OzeZV032W6qze/img/90cef170-c811-4bcc-9fc1-52da60f38d6c.png)<br>    <br>2.  尺码表API组：[https://seller.kuajingmaihuo.com/sop/view/415794628056821162](https://seller.kuajingmaihuo.com/sop/view/415794628056821162) | ![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/3M0OzeZV032W6qze/img/33585744-fb12-4d14-9080-630d78a381f7.png)<br>1.  引用模版：可选择店铺后台已经创建好的尺码表模板。<br>    <br>    1.  下拉单选，选中模板名称后页面填充尺码表数据。<br>        <br>    2.  设置定时任务查询 TEMU 后台 - 商品管理 - 尺码表模板。<br>        <br>    3.  点击【同步】，可手动发起查询 TEMU 后台尺码表模板。<br>        <br>2.  尺码表分类要与【基本信息】选择的产品分类一致。 |

# 数据字典

# 原型