/* ============================================================================
   智能健康管理分析系统 —— 数据库建表脚本
   ----------------------------------------------------------------------------
   依据      : 工作区 my-project-one-frontend 的 src/views、src/stores、src/request-API
               （逐页核对，字段注释里标明页面位置）
   数据库    : my_project_one（可改，见 CREATE DATABASE）
   适配版本  : MySQL 5.7 / 8.0
   表数量    : 9 张
   执行方式  : mysql -u root -p < health_management.sql
   ----------------------------------------------------------------------------
   字段分两类，注释中以【页面】/【技术】标注：
   - 【页面】：前端页面或有状态对象里直接读写的字段；
   - 【技术】：不展示给用户，但后端实现绕不开的字段（密码哈希、账号角色、
     id、状态流转时间等）。
   页面没有的字段一律不建：nickname、账号状态、最后登录、步数/卡路里、
   health_rule、health_alert、email_verify_code 均未建。
   删除策略：
   - health_data 用逻辑删除 deleted（列表有「删除」按钮，数据需可追溯）；
   - 成员退出/被踢出、家庭解散直接删行；
   - 解除管理员绑定不删行，改 admin_bind_request.status = 2。
   ============================================================================ */

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `my_project_one`
    DEFAULT CHARACTER SET utf8mb4
    DEFAULT COLLATE utf8mb4_unicode_ci;

USE `my_project_one`;

-- 重建用（默认注释；会清空数据）
-- DROP TABLE IF EXISTS `health_summary`, `health_suggestion`, `health_data`,
--     `admin_bind_request`, `admin_invite`, `family_member`, `family_group`,
--     `user_emergency_contact`, `user`;


-- ============================================================================
-- 一、账号与个人资料
--    页面：Account/Login.vue、Register.vue、AdminLogin.vue、AdminRegister.vue、
--          home/user/Info/profile.vue、home/admin/me/profile.vue、Info/settings.vue
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. 用户表：普通用户与健康管理员共用，靠 role 区分两套登录入口
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `username`    VARCHAR(50)     NOT NULL                COMMENT '【页面】姓名：注册页、个人资料（只读）、管理员卡片',
    `password`    VARCHAR(100)    NOT NULL                COMMENT '【技术】密码哈希：登录/注册/更改密码（建议 BCrypt，MD5 也可存）',
    `email`       VARCHAR(100)    NOT NULL                COMMENT '【页面】邮箱，登录账号；个人资料、已绑定用户列表',
    `phone`       VARCHAR(20)     DEFAULT NULL            COMMENT '【页面】手机号：个人资料、管理员卡片/详情、已绑定用户列表',
    `avatar`      VARCHAR(255)    DEFAULT NULL            COMMENT '【页面】头像/证件照地址：管理员卡片 admin.Avatar、管理员资料「证件照」上传；普通用户可空',
    `role`        TINYINT         NOT NULL DEFAULT 1      COMMENT '【技术】角色：1 普通用户 / 2 健康管理员（/login 与 /admin-login）',
    `gender`      VARCHAR(10)     DEFAULT NULL            COMMENT '【页面】性别：男 / 女（个人资料）',
    `birth_date`  DATE            DEFAULT NULL            COMMENT '【页面】出生日期（个人资料 DateOfBirth）',
    `age`         TINYINT UNSIGNED DEFAULT NULL           COMMENT '【页面】年龄（个人资料自动计算后保存）',
    `create_time` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '【页面】注册时间（个人资料 user.createTime）',
    `update_time` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '【页面】更新时间（个人资料 user.updateTime）',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_email` (`email`),
    KEY `idx_user_role` (`role`),
    KEY `idx_user_name` (`username`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '用户表（普通用户 / 健康管理员）';

-- ----------------------------------------------------------------------------
-- 2. 应急联系人表：个人资料页 user.emergency 对象
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user_emergency_contact` (
    `id`           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id`      BIGINT UNSIGNED NOT NULL                COMMENT '【技术】所属用户 ID',
    `name`         VARCHAR(50)     NOT NULL                COMMENT '【页面】应急联系人姓名（user.emergency.name）',
    `relationship` TINYINT         NOT NULL DEFAULT 8      COMMENT '【页面】关系：1 配偶 2 父亲 3 母亲 4 儿子 5 女儿 6 兄弟姐妹 7 朋友 8 其他',
    `phone`        VARCHAR(20)     DEFAULT NULL            COMMENT '【页面】电话（user.emergency.phone）',
    `email`        VARCHAR(100)    DEFAULT NULL            COMMENT '【页面】邮箱（user.emergency.mail）',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_emergency_user` (`user_id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '应急联系人表（与用户一对一）';


-- ============================================================================
-- 二、家庭组
--    页面：home/user/FamilyInformation.vue
--    前端对象：user.familyId / familyname / familytype / familyUserlenth，
--              family[] { id, name, type, JoinTime, Inviter }
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 3. 家庭组表：家庭名称、创建人（成员类型 0）、8 位邀请码
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `family_group` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `family_name` VARCHAR(50)     NOT NULL                COMMENT '【页面】家庭名称（familyname，页面顶部“XX 欢迎你”）',
    `creator_id`  BIGINT UNSIGNED NOT NULL                COMMENT '【页面】创建人（familyDatails.CreateUser / 成员类型 0）',
    `invite_code` CHAR(8)         NOT NULL                COMMENT '【页面】8 位家庭邀请码（InvitationCode，加入家庭时输入）',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_family_invite_code` (`invite_code`),
    KEY `idx_family_creator` (`creator_id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '家庭组表';

-- ----------------------------------------------------------------------------
-- 4. 家庭成员表：成员类型 0 创建人 / 1 监护人 / 2 被监护人
--    前端 family[].type、family[].Inviter、family[].JoinTime、user.familytype
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `family_member` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `family_id`   BIGINT UNSIGNED NOT NULL                COMMENT '【技术】家庭组 ID（user.familyId）',
    `user_id`     BIGINT UNSIGNED NOT NULL                COMMENT '【页面】成员用户 ID（family[].name 关联）',
    `member_type` TINYINT         NOT NULL DEFAULT 2      COMMENT '【页面】成员类型：0 创建人 / 1 监护人 / 2 被监护人（family[].type）',
    `inviter_id`  BIGINT UNSIGNED DEFAULT NULL            COMMENT '【页面】邀请人用户 ID（family[].Inviter，创建人为 NULL）',
    `join_time`   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '【页面】加入时间（family[].JoinTime）',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_family_member` (`family_id`, `user_id`),
    KEY `idx_member_user` (`user_id`),
    KEY `idx_member_inviter` (`inviter_id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '家庭成员表';


-- ============================================================================
-- 三、健康管理员协作
--    页面：home/admin/InviteManagement.vue、UserManagement/UserApplication.vue、
--          UserManagement/BindUser.vue、home/user/ChooseHealthManager.vue
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 5. 管理员邀请码表：邀请管理页表格（邀请码/状态/被邀请人/创建/过期/使用时间）
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_invite` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `invite_code` CHAR(8)         NOT NULL                COMMENT '【页面】8 位管理员邀请码（管理员注册页 InvitationCode）',
    `inviter_id`  BIGINT UNSIGNED NOT NULL                COMMENT '【技术】邀请人（当前管理员）用户 ID',
    `invitee_id`  BIGINT UNSIGNED DEFAULT NULL            COMMENT '【页面】被邀请人用户 ID，注册成功后回填',
    `status`      TINYINT         NOT NULL DEFAULT -1     COMMENT '【页面】状态：-1 待使用 / 0 已过期 / 1 已使用（页面 InvitationCodeStatus）',
    `expire_time` DATETIME        NOT NULL                COMMENT '【页面】过期时间（表格“过期时间”列）',
    `used_time`   DATETIME        DEFAULT NULL            COMMENT '【页面】使用时间（表格“使用时间”列）',
    `create_time` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '【页面】创建时间（表格“创建时间”列）',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_invite_code` (`invite_code`),
    KEY `idx_invite_inviter` (`inviter_id`),
    KEY `idx_invite_status_expire` (`status`, `expire_time`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '管理员邀请码表';

-- ----------------------------------------------------------------------------
-- 6. 管理员绑定申请表
--    前端：ChooseHealthManager 的 admin.review / 取消选择 / 重新申请；
--          UserApplication 的申请人、申请时间、审批时间、状态（-1 待审批 / 0 拒绝 / 1 同意）
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_bind_request` (
    `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id`    BIGINT UNSIGNED NOT NULL                COMMENT '【页面】申请用户 ID',
    `admin_id`   BIGINT UNSIGNED NOT NULL                COMMENT '【页面】目标健康管理员用户 ID',
    `status`     TINYINT         NOT NULL DEFAULT -1     COMMENT '【页面】状态：-1 待审批 / 0 已拒绝 / 1 已同意 / 2 已解除',
    `apply_time` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '【页面】申请时间',
    `audit_time` DATETIME        DEFAULT NULL            COMMENT '【页面】审批时间',
    PRIMARY KEY (`id`),
    KEY `idx_bind_user_status` (`user_id`, `status`),
    KEY `idx_bind_admin_status` (`admin_id`, `status`),
    KEY `idx_bind_apply_time` (`apply_time`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '管理员绑定申请表';


-- ============================================================================
-- 四、健康数据、建议与总结报告
--    页面：home/user/EnterHealthInformation.vue、HealthInformationDetails.vue、
--          HealthManagerAdvice.vue、SummaryReport.vue、
--          home/admin/SuggestionManagement.vue、UserManagement/Details/Details.vue
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 7. 健康数据表
--    前端 HealthInformation 对象 + 列表 tableData 的字段一一对应
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `health_data` (
    `id`                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id`             BIGINT UNSIGNED NOT NULL                COMMENT '【页面】被记录人用户 ID（表单“姓名”选中的家庭成员）',
    `recorder_id`         BIGINT UNSIGNED NOT NULL                COMMENT '【页面】来源/录入人（前端 Source = 当前登录用户 ID）',
    `record_time`         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '【页面】记录时间（RecordTime、列表“记录时间”、趋势图横轴）',
    `height`              DECIMAL(4, 2)   DEFAULT NULL            COMMENT '【页面】身高 m（Height）',
    `weight`              DECIMAL(5, 2)   DEFAULT NULL            COMMENT '【页面】体重 kg（Weight）',
    `bmi`                 DECIMAL(4, 2)   DEFAULT NULL            COMMENT '【页面】BMI（前端 toFixed(2) 计算后提交）',
    `diastolic_pressure`  SMALLINT UNSIGNED DEFAULT NULL          COMMENT '【页面】舒张压 mmHg（DiastolicPressure）',
    `systolic_pressure`   SMALLINT UNSIGNED DEFAULT NULL          COMMENT '【页面】收缩压 mmHg（SystolicBloodPressure）',
    `blood_sugar`         DECIMAL(5, 2)   DEFAULT NULL            COMMENT '【页面】血糖 mmol/L（BloodSugar）',
    `heart_rate`          SMALLINT UNSIGNED DEFAULT NULL          COMMENT '【页面】心率 次/分（HeartRate）',
    `blood_oxygen`        DECIMAL(5, 2)   DEFAULT NULL            COMMENT '【页面】血氧饱和度 %（BloodOxygen）',
    `sleep_time`          DECIMAL(4, 2)   DEFAULT NULL            COMMENT '【页面】睡眠时长 小时（sleepTime）',
    `sleep_quality`       VARCHAR(10)     DEFAULT NULL            COMMENT '【页面】睡眠质量：Excellent / Good / Poor（sleepQuality）',
    `symptoms`            JSON                                    COMMENT '【页面】症状多选（symptoms），JSON 数组，如 ["headache","fatigue"]；无则 ["None"]',
    `is_medication_taken` TINYINT(1)      DEFAULT NULL            COMMENT '【页面】是否服药（isMedicationTaken）',
    `is_fasting`          TINYINT(1)      DEFAULT NULL            COMMENT '【页面】是否空腹测量（isFasting）',
    `remark`              VARCHAR(500)    DEFAULT NULL            COMMENT '【页面】备注（Remark）',
    `update_by`           BIGINT UNSIGNED DEFAULT NULL            COMMENT '【页面】最后更新用户（列表 updateUser）',
    `update_time`         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '【页面】最后修改时间（列表 updateTime）',
    `deleted`             TINYINT         NOT NULL DEFAULT 0      COMMENT '【技术】逻辑删除：0 未删除 / 1 已删除（列表“删除”按钮）',
    PRIMARY KEY (`id`),
    KEY `idx_hd_user_time` (`user_id`, `record_time`),
    KEY `idx_hd_record_time` (`record_time`),
    KEY `idx_hd_recorder` (`recorder_id`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '健康数据表';

-- ----------------------------------------------------------------------------
-- 8. 健康建议表
--    前端：HealthManagerAdvice 的 msg { title, data, details } / status；
--          SuggestionManagement 的 formData { userId, title, detail, SendTime }、列表 status
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `health_suggestion` (
    `id`        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `admin_id`  BIGINT UNSIGNED NOT NULL                COMMENT '【技术】发送人（当前健康管理员）用户 ID',
    `user_id`   BIGINT UNSIGNED NOT NULL                COMMENT '【页面】接收用户（formData.userId / 列表“接收用户”）',
    `title`     VARCHAR(100)    NOT NULL                COMMENT '【页面】标题（formData.title、列表“标题”）',
    `content`   MEDIUMTEXT      NOT NULL                COMMENT '【页面】内容 HTML（TipTap 输出 detail / details，前端 v-html 渲染）',
    `is_read`   TINYINT         NOT NULL DEFAULT 0      COMMENT '【页面】是否已读：0 未读 / 1 已读（列表 status）',
    `send_time` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '【页面】发送/接收时间（SendTime、receivedTime、列表“发送时间”）',
    PRIMARY KEY (`id`),
    KEY `idx_sug_user_read` (`user_id`, `is_read`),
    KEY `idx_sug_admin_time` (`admin_id`, `send_time`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '健康建议表（管理员 → 用户）';

-- ----------------------------------------------------------------------------
-- 9. 健康总结报告表
--    前端：SummaryReport 的列表 { title, data } 与详情 { title, data, details }
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `health_summary` (
    `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
    `user_id`     BIGINT UNSIGNED NOT NULL                COMMENT '【技术】报告所属用户 ID',
    `title`       VARCHAR(100)    NOT NULL                COMMENT '【页面】报告标题（列表“报告列表”项）',
    `content`     MEDIUMTEXT      NOT NULL                COMMENT '【页面】报告正文 HTML（details，前端 v-html 渲染）',
    `create_time` DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '【页面】生成时间（列表中的 data）',
    PRIMARY KEY (`id`),
    KEY `idx_sum_user_time` (`user_id`, `create_time`)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
  COMMENT = '健康总结报告表';

-- 脚本结束
