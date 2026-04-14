# 系统模块-公司管理重构方案设计 (Phase 2)

## 一、 数据实体模型设计 (Data Models)

> **设计说明**: 核心包含公司主实体（`companies`）、公司证照附件（`company_attachments`）、以及与使用团队、银行账户的关联关系映射。

### 1. `companies` 公司主表实体模型设计
>
> **设计说明**: 存储各个国家公司主体的基本信息、注册信息。针对不同国家的不同字段，采用 JSON 扩展字段存储非共性的特有字段或采用宽表设计。

| 字段名 (En) | 字段名 (Cn) | 类型 (Type)   | 必填 | 约束/索引  | 枚举/备注                              |
| :---------- | :---------- | :------------ | :--- | :--------- | :------------------------------------- |
| `id`        | 主键        | BigInt        | Yes  | **PK**     | 雪花ID                                 |
| `tenant_id` | 租户ID      | String(32)    | Yes  | Index      | SaaS隔离维度                           |
| `country`   | 注册国家代码| String(10)    | Yes  | Index      | CN:中国, HK:香港, US:美国, GB:英国等   |
| `name_cn`   | 公司中文名  | String(128)   | No   | -          | 中国大陆为必填；香港存繁体；英美法不展现此列 |
| `name_en`   | 公司英文名  | String(128)   | No   | -          | 香港、海外必填                         |
| `reg_num`   | 注册号码    | String(64)    | Yes  | **Unique** | 统一社会信用代码/CR号/EIN等            |
| `company_type`| 公司类型  | String(32)    | Yes  | -          | 结合国家枚举：Limited Company / LLC 等 |
| `status`    | 状态        | TinyInt       | Yes  | Index      | 10:正常, 20:异常, 30:注销              |
| `reg_address`| 注册地址   | String(512)   | No   | -          | 中英双语地址视国家启用输入             |
| `reg_date`  | 注册时间    | Date          | No   | -          |                                        |
| `legal_rep` | 法人/董事   | String(64)    | No   | -          |                                        |
| `agent`     | 代理商      | String(128)   | No   | -          | 海外公司特有                           |
| `security_level`| 安全级别| TinyInt       | No   | -          |                                        |
| `extra_info`| 扩展信息    | JSON          | No   | -          | 存储如：股东信息、占股、身份证号等非结构化附属数据 |
| `created_at`| 创建时间    | DateTime      | Yes  | -          | 标准管理字段                           |
| `created_by`| 创建人      | String(32)    | Yes  | -          | 标准管理字段                           |
| `updated_at`| 更新时间    | DateTime      | Yes  | -          | 标准管理字段                           |
| `updated_by`| 更新人      | String(32)    | Yes  | -          | 标准管理字段                           |
| `is_deleted`| 软删除标识  | Boolean       | Yes  | Index      | Default: 0                             |
| `version`   | 乐观锁版本号| Int           | Yes  | -          | 并发控制                               |

**关联关系 (Relations)**:

- `One-to-Many` with `company_attachments` (公司档案证照)
- `Many-to-Many` with `teams` (通过 `company_team_rel` 中间表关联销售团队)
- `One-to-Many` with `company_bank_accounts` (第三方银行账号)

### 2. `company_attachments` 公司附件与证照实体
>
> **设计说明**: 用于管理公司的各类证件、批文，增加状态及有效期维度以便于进行到期预警机制。

| 字段名 (En) | 字段名 (Cn) | 类型 (Type)   | 必填 | 约束/索引  | 枚举/备注                              |
| :---------- | :---------- | :------------ | :--- | :--------- | :------------------------------------- |
| `id`        | 主键        | BigInt        | Yes  | **PK**     | 雪花ID                                 |
| `company_id`| 公司ID      | BigInt        | Yes  | Index      | 关联 companies.id                      |
| `doc_type`  | 文件类型    | String(32)    | Yes  | Index      | business_license(营业执照), id_card(身份证) 等 |
| `file_url`  | 文件地址    | String(512)   | Yes  | -          | OSS/S3 链接                            |
| `expire_date`| 到期时间   | Date          | No   | Index      | 证照有效期限（用于定时巡检预警）       |
| `status`    | 证件状态    | TinyInt       | Yes  | Index      | 10:有效, 20:即将过期(如30天内), 30:已过期 |
| `is_deleted`| 软删除标识  | Boolean       | Yes  | Index      | Default: 0                             |
| `version`   | 乐观锁版本号| Int           | Yes  | -          | 并发控制                               |
| *(管理字段)*| ...         | ...           | ...  | ...        | cre/upd等标准管理字段                  |

### 3. `company_team_rel` 公司与团队关联关系表 (中间表)
>
> **设计说明**: 解决原始需求中“一个公司可能被多个团队使用，一个团队也可使用多个公司”的多对多关联关系。

| 字段名 (En) | 字段名 (Cn) | 类型 (Type)   | 必填 | 约束/索引  | 枚举/备注                              |
| :---------- | :---------- | :------------ | :--- | :--------- | :------------------------------------- |
| `id`        | 主键        | BigInt        | Yes  | **PK**     | 雪花ID                                 |
| `company_id`| 公司ID      | BigInt        | Yes  | **Unique** | 关联 companies.id (联合唯一)           |
| `team_id`   | 团队ID      | BigInt        | Yes  | **Unique** | 关联 teams.id (联合唯一)               |
| `is_deleted`| 软删除标识  | Boolean       | Yes  | Index      | Default: 0                             |

### 4. `company_bank_accounts` 公司银行账户映射 (View/Read-Only or Sync)
>
> **设计说明**: 需求要求详情页增加《我的银行》标签页。为保证数据一致性，建议此处不直接复制存储银行信息，而是通过 `company_id` 实时读取“资金/第三方账户模块”的记录。如果本系统为单体，则直接 One-to-Many 关联查询；如果是微服务，此表作为防腐层数据同步快照表。
