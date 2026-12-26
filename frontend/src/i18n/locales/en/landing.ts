export default {
  batchImageGuide: {
    title: 'Batch Image Generation',
    description: 'Submit multiple prompts in one job and download the generated images when complete'
  },
  // Home Page
  home: {
    viewOnGithub: 'View on GitHub',
    viewDocs: 'View Documentation',
    docs: 'Docs',
    switchToLight: 'Switch to Light Mode',
    switchToDark: 'Switch to Dark Mode',
    dashboard: 'Dashboard',
    login: 'Login',
    getStarted: 'Get Started',
    goToDashboard: 'Go to Dashboard',
    hero: {
      title: 'Every AI request,',
      accent: 'delivered reliably.',
      description: 'Connect through one OpenAI or Anthropic compatible endpoint. Let the gateway handle upstream routing so you can focus on your product.',
      connect: 'How to connect',
      explore: 'Explore',
      models: 'Claude, GPT and Gemini through one API',
      failover: 'Switch routes automatically on failure',
      cost: 'Track token usage for every request'
    },
    routing: {
      label: 'Smart routing',
      title: 'Every request',
      accent: 'finds its orbit.',
      description: 'The gateway balances requests across available upstream accounts based on current load. If a route fails, it tries another available route.',
      hint: 'Move your pointer over the orbits to scatter the stars.',
      Claude: 'Use Opus, Sonnet and Haiku with the Messages API or Claude Code.',
      GPT: 'Access GPT and Codex through Chat Completions and Responses.',
      Gemini: 'Work with long documents or combine text and images in one request.',
      Antigravity: 'Additional upstream routes help distribute traffic at peak hours.'
    },
    features: {
      label: 'Core features',
      title: 'Reliability comes first',
      key: { title: 'One key for all your models', description: 'Access every model in your group with one API key. No separate accounts to manage.' },
      server: { title: 'Load balancing', description: 'Spread traffic across accounts to reduce queues and recover from upstream failures.' },
      chartBar: { title: 'Usage tracking', description: 'Track input and output tokens and set a separate spending limit for each key.' },
      shield: { title: 'Session persistence', description: 'Keep conversations on the same route to reuse cached context and reduce costs.' },
      globe: { title: 'API compatibility', description: 'Use OpenAI, Anthropic or Gemini clients with a new endpoint and key.' }
    },
    billing: {
      label: 'Transparent billing',
      title: 'See the cost',
      accent: 'of every request.',
      description: 'Track input, output, cache reads and cache writes separately. Filter by date, key or model to see the cost and latency of each request.',
      usage: 'Compare token usage and costs by model',
      limits: 'Set spending limits for individual project keys',
      details: 'Review request logs to find unexpected costs'
    },
    connect: {
      label: 'Quick start',
      title: 'Change the base URL',
      accent: 'and take off.',
      description: 'Keep using your SDK, Claude Code or Codex. Enter the endpoint below, add your key and select a model available to your group.'
    },
    cta: {
      title: 'Your next request',
      accent: 'starts here.',
      description: 'Sign in, create a key and send your first request.'
    },
    footer: {
      allRightsReserved: 'All rights reserved.'
    }
  },

  // Key Usage Query Page
  keyUsage: {
    title: 'API Key Usage',
    subtitle: 'Enter your API Key to view real-time spending and usage status',
    placeholder: 'sk-ant-mirror-xxxxxxxxxxxx',
    query: 'Query',
    querying: 'Querying...',
    privacyNote: 'Your Key is processed locally in the browser and will not be stored',
    dateRange: 'Date Range:',
    dateRangeToday: 'Today',
    dateRange7d: '7 Days',
    dateRange30d: '30 Days',
    dateRange90d: '90 Days',
    dateRangeCustom: 'Custom',
    apply: 'Apply',
    used: 'Used',
    detailInfo: 'Detail Information',
    tokenStats: 'Token Statistics',
    dailyDetail: 'Daily Detail',
    modelStats: 'Model Usage Statistics',
    // Table headers
    date: 'Date',
    model: 'Model',
    requests: 'Requests',
    inputTokens: 'Input Tokens',
    outputTokens: 'Output Tokens',
    cacheCreationTokens: 'Cache Creation',
    cacheReadTokens: 'Cache Read',
    cacheWriteTokens: 'Cache Write',
    totalTokens: 'Total Tokens',
    cost: 'Cost',
    // Status
    quotaMode: 'Key Quota Mode',
    walletBalance: 'Wallet Balance',
    // Ring card titles
    totalQuota: 'Total Quota',
    limit5h: '5-Hour Limit',
    limitDaily: 'Daily Limit',
    limit7d: '7-Day Limit',
    limitWeekly: 'Weekly Limit',
    limitMonthly: 'Monthly Limit',
    // Detail rows
    remainingQuota: 'Remaining Quota',
    expiresAt: 'Expires At',
    todayExpires: '(expires today)',
    daysLeft: '({days} days)',
    usedQuota: 'Used Quota',
    resetNow: 'Resetting soon',
    subscriptionType: 'Subscription Type',
    billingType: 'Billing Type',
    subscriptionExpires: 'Subscription Expires',
    // Usage stat cells
    todayRequests: 'Today Requests',
    todayInputTokens: 'Today Input',
    todayOutputTokens: 'Today Output',
    todayTokens: 'Today Tokens',
    todayCacheCreation: 'Today Cache Creation',
    todayCacheRead: 'Today Cache Read',
    todayCost: 'Today Cost',
    rpmTpm: 'RPM / TPM',
    totalRequests: 'Total Requests',
    totalInputTokens: 'Total Input',
    totalOutputTokens: 'Total Output',
    totalTokensLabel: 'Total Tokens',
    totalCacheCreation: 'Total Cache Creation',
    totalCacheRead: 'Total Cache Read',
    totalCost: 'Total Cost',
    avgDuration: 'Avg Duration',
    // Messages
    enterApiKey: 'Please enter an API Key',
    querySuccess: 'Query successful',
    queryFailed: 'Query failed',
    queryFailedRetry: 'Query failed, please try again later',
    noDailyUsage: 'No daily usage data',
  },

  // Setup Wizard
  setup: {
    title: 'Sub2API Setup',
    description: 'Configure your Sub2API instance',
    database: {
      title: 'Database Configuration',
      description: 'Connect to your PostgreSQL database',
      host: 'Host',
      port: 'Port',
      username: 'Username',
      password: 'Password',
      databaseName: 'Database Name',
      sslMode: 'SSL Mode',
      passwordPlaceholder: 'Password',
      ssl: {
        disable: 'Disable',
        require: 'Require',
        verifyCa: 'Verify CA',
        verifyFull: 'Verify Full'
      }
    },
    redis: {
      title: 'Redis Configuration',
      description: 'Connect to your Redis server',
      host: 'Host',
      port: 'Port',
      username: 'Username (optional)',
      password: 'Password (optional)',
      database: 'Database',
      usernamePlaceholder: 'Leave empty for default user',
      passwordPlaceholder: 'Password',
      enableTls: 'Enable TLS',
      enableTlsHint: 'Use TLS when connecting to Redis (public CA certs)'
    },
    admin: {
      title: 'Admin Account',
      description: 'Create your administrator account',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      passwordPlaceholder: 'Min 8 characters',
      confirmPasswordPlaceholder: 'Confirm password',
      passwordMismatch: 'Passwords do not match'
    },
    ready: {
      title: 'Ready to Install',
      description: 'Review your configuration and complete setup',
      database: 'Database',
      redis: 'Redis',
      adminEmail: 'Admin Email'
    },
    status: {
      testing: 'Testing...',
      success: 'Connection Successful',
      testConnection: 'Test Connection',
      installing: 'Installing...',
      completeInstallation: 'Complete Installation',
      completed: 'Installation completed!',
      redirecting: 'Redirecting to login page...',
      restarting: 'Service is restarting, please wait...',
      timeout: 'Service restart is taking longer than expected. Please refresh the page manually.'
    }
  },

  // Common
}
