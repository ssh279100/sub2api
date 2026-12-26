export default {
  batchImageGuide: {
    title: '图片批量生成',
    description: '一次提交多条提示词，任务完成后可统一下载图片结果'
  },
  // Home Page
  home: {
    viewOnGithub: '在 GitHub 上查看',
    viewDocs: '查看文档',
    docs: '文档',
    switchToLight: '切换到浅色模式',
    switchToDark: '切换到深色模式',
    dashboard: '控制台',
    login: '登录',
    getStarted: '立即开始',
    goToDashboard: '进入控制台',
    hero: {
      title: '让每一次 AI 调用，',
      accent: '都稳稳抵达。',
      description: '通过统一的 OpenAI / Anthropic 兼容接口，让网关为你调度多条上游线路。少维护几套账号和密钥，多花时间打磨产品。',
      connect: '查看接入方式',
      explore: '向下探索',
      models: 'Claude、GPT、Gemini，一个接口全部调用',
      failover: '上游异常时，自动切换可用线路',
      cost: '按 token 统计用量，每一笔都能追溯'
    },
    routing: {
      label: '智能路由',
      title: '每个请求，',
      accent: '都走最优的星轨。',
      description: '网关会根据上游线路的可用性和当前负载分配请求。遇到线路故障时，自动尝试其他可用线路。',
      hint: '把鼠标移到右侧星轨上，拨动看看。',
      Claude: '通过 Messages 接口调用 Opus、Sonnet 和 Haiku，也可连接 Claude Code。',
      GPT: '支持 GPT 和 Codex，兼容 Chat Completions 与 Responses 接口。',
      Gemini: '用 Gemini 处理长文本，或在同一次请求里传入图片和文字。',
      Antigravity: '提供额外的上游选择，在繁忙时段分担请求。'
    },
    features: {
      label: '核心能力',
      title: '稳定，是一切的起点',
      key: { title: '一把密钥，全部模型', description: '创建一把 API 密钥，就能调用分组内的模型，无需为每个平台分别管理账号。' },
      server: { title: '多线路调度', description: '把请求分配到可用的上游账号，减少高峰期排队和单条线路故障带来的影响。' },
      chartBar: { title: '用量看得见', description: '按输入和输出的 token 数量统计用量，还能为每把密钥单独设置额度。' },
      shield: { title: '会话保持', description: '同一会话优先沿用原来的线路，方便复用缓存，降低长对话的重复开销。' },
      globe: { title: '协议兼容', description: '支持 OpenAI、Anthropic 和 Gemini 协议，现有工具只需调整接口地址和密钥。' }
    },
    billing: {
      label: '透明计费',
      title: '每一次调用，',
      accent: '都有一笔清楚的账。',
      description: '输入、输出、缓存写入和读取分别统计。按日期、密钥或模型筛选，查看每条请求的耗时和费用。',
      usage: '按模型查看 token 用量和费用',
      limits: '为不同项目的密钥分别设置额度上限',
      details: '逐条核对请求明细，定位异常开销'
    },
    connect: {
      label: '快速接入',
      title: '改一个 Base URL，',
      accent: '就能起飞。',
      description: '沿用现有的 SDK、Claude Code 或 Codex。填入下方地址和你的密钥，选择分组中可用的模型即可开始调用。'
    },
    cta: {
      title: '下一次调用，',
      accent: '从这里出发。',
      description: '登录控制台，创建密钥，发出你的第一个请求。'
    },
    footer: {
      allRightsReserved: '保留所有权利。'
    }
  },

  // Key Usage Query Page
  keyUsage: {
    title: 'API Key 用量查询',
    subtitle: '输入您的 API Key 以查看实时消费金额与使用状态',
    placeholder: 'sk-ant-mirror-xxxxxxxxxxxx',
    query: '查询',
    querying: '查询中...',
    privacyNote: '您的 Key 仅在浏览器本地处理，不会被存储',
    dateRange: '统计范围:',
    dateRangeToday: '今日',
    dateRange7d: '7 天',
    dateRange30d: '30 天',
    dateRange90d: '90 天',
    dateRangeCustom: '自定义',
    apply: '应用',
    used: '已使用',
    detailInfo: '详细信息',
    tokenStats: 'Token 统计',
    dailyDetail: '按日明细',
    modelStats: '模型用量统计',
    // Table headers
    date: '日期',
    model: '模型',
    requests: '请求数',
    inputTokens: '输入 Tokens',
    outputTokens: '输出 Tokens',
    cacheCreationTokens: '缓存创建',
    cacheReadTokens: '缓存读取',
    cacheWriteTokens: '缓存写入',
    totalTokens: '总 Tokens',
    cost: '费用',
    // Status
    quotaMode: 'Key 限额模式',
    walletBalance: '钱包余额',
    // Ring card titles
    totalQuota: '总额度',
    limit5h: '5 小时限额',
    limitDaily: '日限额',
    limit7d: '7 天限额',
    limitWeekly: '周限额',
    limitMonthly: '月限额',
    // Detail rows
    remainingQuota: '剩余额度',
    expiresAt: '过期时间',
    todayExpires: '(今日到期)',
    daysLeft: '({days} 天)',
    usedQuota: '已用额度',
    resetNow: '即将重置',
    subscriptionType: '订阅类型',
    billingType: '计费方式',
    subscriptionExpires: '订阅到期',
    // Usage stat cells
    todayRequests: '今日请求',
    todayInputTokens: '今日输入',
    todayOutputTokens: '今日输出',
    todayTokens: '今日 Tokens',
    todayCacheCreation: '今日缓存创建',
    todayCacheRead: '今日缓存读取',
    todayCost: '今日费用',
    rpmTpm: 'RPM / TPM',
    totalRequests: '累计请求',
    totalInputTokens: '累计输入',
    totalOutputTokens: '累计输出',
    totalTokensLabel: '累计 Tokens',
    totalCacheCreation: '累计缓存创建',
    totalCacheRead: '累计缓存读取',
    totalCost: '累计费用',
    avgDuration: '平均耗时',
    // Messages
    enterApiKey: '请输入 API Key',
    querySuccess: '查询成功',
    queryFailed: '查询失败',
    queryFailedRetry: '查询失败，请稍后重试',
    noDailyUsage: '暂无按日用量数据',
  },

  // Setup Wizard
  setup: {
    title: 'Sub2API 安装向导',
    description: '配置您的 Sub2API 实例',
    database: {
      title: '数据库配置',
      description: '连接到您的 PostgreSQL 数据库',
      host: '主机',
      port: '端口',
      username: '用户名',
      password: '密码',
      databaseName: '数据库名称',
      sslMode: 'SSL 模式',
      passwordPlaceholder: '密码',
      ssl: {
        disable: '禁用',
        require: '要求',
        verifyCa: '验证 CA',
        verifyFull: '完全验证'
      }
    },
    redis: {
      title: 'Redis 配置',
      description: '连接到您的 Redis 服务器',
      host: '主机',
      port: '端口',
      username: '用户名（可选）',
      password: '密码（可选）',
      database: '数据库',
      usernamePlaceholder: '默认用户留空',
      passwordPlaceholder: '密码',
      enableTls: '启用 TLS',
      enableTlsHint: '连接 Redis 时使用 TLS（公共 CA 证书）'
    },
    admin: {
      title: '管理员账户',
      description: '创建您的管理员账户',
      email: '邮箱',
      password: '密码',
      confirmPassword: '确认密码',
      passwordPlaceholder: '至少 8 个字符',
      confirmPasswordPlaceholder: '确认密码',
      passwordMismatch: '密码不匹配'
    },
    ready: {
      title: '准备安装',
      description: '检查您的配置并完成安装',
      database: '数据库',
      redis: 'Redis',
      adminEmail: '管理员邮箱'
    },
    status: {
      testing: '测试中...',
      success: '连接成功',
      testConnection: '测试连接',
      installing: '安装中...',
      completeInstallation: '完成安装',
      completed: '安装完成！',
      redirecting: '正在跳转到登录页面...',
      restarting: '服务正在重启，请稍候...',
      timeout: '服务重启时间超出预期，请手动刷新页面。'
    }
  },

  // Common
}
