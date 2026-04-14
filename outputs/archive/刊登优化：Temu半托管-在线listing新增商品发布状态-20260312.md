# 刊登优化：Temu半托管-在线listing新增商品发布状态

# 一、版本说明

## 基础信息

版本：2.0

编写人： 吴志颖

创建时间：2024-11-27 15:41:55

# 二、背景与目标

目前 TEMU 半托管的在线 listing 里，没有区分商品在后台店铺的真实状态，无法知道到底是上架还是下还是其他状态，需要将他们区分开来。因为目前数据分析部算绩效的时候，需要判断 temu 平台最新上架的listing条数，然后，目前这个在线 listing 里有下架（运营不卖类似废弃掉的listing）导致无法判断。与shopee.lazada平台一样即可，谢谢

# 三、方案设计

## 3.1 【在线商品】页面下新增筛选条件【状态】

**3.1.1 【状态】查询条件说明：**

1.  **下拉多选，选项内容：在售、未发布到站点、下架**
    
2.  **默认为空，为空表示查询所有状态条件**
    
3.  **选择条件后，筛选列表中符合的数据。**
    

![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/XNkOMMNQpYWEOY74/img/614e01bd-415e-44a4-9a0c-00b88f492ea8.png)

**3.1.2 列表新增【状态】字段**

注意：因为 TEMU 返回的货品状态是 SKC 维度的，并且 TEMU 上架是以 SKC 维度上架，所以需要加在中台的 SKU 这，SKU 的商品状态与 SKC 保持一致

![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/XNkOMMNQpYWEOY74/img/1068b14f-8554-47cf-a75e-b6741692a560.png)

## 3.2 对接 TEMU 半托管的接口：查询货品生命周期状态（bg.product.search）

TEMU 半托管 接口文档地址：https://seller.kuajingmaihuo.com/sop/view/750197804480663142#CK9soN

开发者账号密码：询问王雨

### 接口说明

请求方向：中台——》TEMU

接口说明：使用此 API 获取商品的发布状态

### 接口返回字段映射

**selectStatus：**

| **中台 TEMU 在线 listing 状态** | **枚举值** |
| --- | --- |
| 在售 | 12 |
| 未发布到站点 | 0、1、14、15、16、2、3、4、5、6、7、8、9、10、11 |
| 下架 | 13、17 |

![image.png](https://alidocs.oss-cn-zhangjiakou.aliyuncs.com/res/XNkOMMNQpYWEOY74/img/7446b162-a466-468d-8ac0-03db3a342f93.png)

### 补充说明

1.  接口调用时机：每隔 30 分钟调拨用一次该接口，进行全在线 listing 的商品发布状态查询。