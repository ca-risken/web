const en = {
  assetView: {
    riskAggregationPaused:
      'Risk information aggregation is temporarily paused.',
    loading: 'Loading assets…',
    loadingHint:
      'Loading may take longer with many findings. Narrow the score range to load results faster.',
    riskInformation: 'Risk information',
    riskLabels: {
      kev: 'Exploitation: listed in KEV',
      internet: 'Public access settings detected',
      exploit: 'Exploitation: public exploit / PoC available',
    },
    riskUnknown:
      'No SCC evidence of public access or exploits. This does not establish that the asset is private or safe.',
    riskCount: 'Evidence: {count} Findings',
    openRiskFinding: 'Open Finding {id}',

    showAISummary: 'Show AI summary: {description}',
    categoryCount: '{count} categories',
    remediationCandidates: 'Remediation candidates',
    packageName: 'Package',
    packageType: 'Type',
    multipleVersions: 'Multiple ({count})',
    showPackageFindings: 'Show Findings for {package}',
    status: 'Status',
    findingScore: 'Score',
    findingDescription: 'Finding',
    actions: 'Actions',

    workLocation: 'Inferred change location',
    workTypes: {
      app: 'Application dependency update candidates',
      os: 'OS package update candidates',
      location: 'Library update candidates',
      unknown: 'Review required',
    },
    unknownPackage: 'Package information unavailable',
    currentVersion: 'Detected version',
    fixedVersion: 'Fixed version',
    unknownVersion: 'Unknown',
    noFixedVersion: 'Fix version unavailable',

    copyName: 'Copy asset name',
    nameCopied: 'Asset name copied.',
    copyFailed: 'Could not copy asset name.',

    summary: '{findings} Findings grouped into {assets} assets',
    dataSource: 'Data source',
    countValue: '{count}',
    showFindings: 'Show {count} Findings',
    locations: 'Show images and detection locations',
    fixedPackage: 'Fixed package / version',
    assets: 'Asset view',
    scope:
      'Supports Google SCC, Asset Inventory, CloudSploit and AWS Access Analyzer, GuardDuty, CloudSploit, Admin Checker.',
    type: 'Asset type',
    name: 'Asset name',
    project: 'Project ID',
    score: 'Maximum score',
    count: 'Finding count',
    details: 'Details',
    open: 'Open finding',
    package: 'Package / version',
    image: 'Image',
    files: 'Files',
    error: 'Unable to load findings.',
    retry: 'Retry',
    previous: 'Previous',
    next: 'Next',
  },
  findingRemediation: {
    generate: 'Generate AI remediation proposal',
    title: 'AI remediation proposal',
    currentState: 'Verified current state',
    steps: 'Remediation steps',
    verify: 'Verification command',
    failed: 'Could not generate a remediation proposal.',
    timeout:
      'Generation timed out. Reopen the finding later to check the proposal.',
  },
  btn: {
    SIGNIN: 'SIGNIN',
    'REQUEST PROJECT ROLE': 'REQUEST PROJECT ROLE',
    HOME: 'HOME',
    CANCEL: 'CANCEL',
    'EDIT PROJECT': 'EDIT PROJECT',
    'CREATE NEW PROJECT': 'CREATE NEW PROJECT',
    'EDIT ORGANIZATION': 'EDIT ORGANIZATION',
    'CREATE NEW ORGANIZATION': 'CREATE NEW ORGANIZATION',
    'VIEW FINDING': 'VIEW FINDING',
    ADD: 'ADD',
    ARCHIVE: 'ARCHIVE',
    'ARCHIVE ALL': 'ARCHIVE ALL',
    REGIST: 'REGIST',
    RESERVE: 'RESERVE',
    SAVE: 'SAVE',
    SUBMIT: 'SUBMIT',
    PEND: 'PEND',
    'PEND ALL': 'PEND ALL',
    DELETE: 'DELETE',
    SEND: 'SEND',
    'TEST NOTIFICATION': 'TEST NOTIFICATION',
    'NEW TAG': 'NEW TAG',
    'NEW WORD': 'NEW WORD',
    TAG: 'TAG',
    SCAN: 'SCAN',
    'Chat with AI': 'Chat with AI',
    'FULL SCAN': 'FULL SCAN',
    'SHOW SCAN RESULT': 'SHOW SCAN RESULT',
    ATTACH: 'ATTACH',
    'ATTACH ALL': 'ATTACH ALL',
    DETACH: 'DETACH',
    ENABLE: 'ENABLE',
    DISABLE: 'DISABLE',
    'CREATE NEW RULE': 'CREATE NEW RULE',
    'CREATE NEW NOTIFICATION': 'CREATE NEW NOTIFICATION',
    'DOWNLOAD REPORT (PROJECT)': 'DOWNLOAD REPORT (PROJECT)',
    'DOWNLOAD REPORT (ORGANIZATION)': 'DOWNLOAD REPORT (ORGANIZATION)',
    'All Projects': 'All Projects',
    'DOWNLOAD REPORT (ALL)': 'DOWNLOAD REPORT (ALL)',
    'AUTO GENERATE EXTERNAL ID': 'AUTO GENERATE EXTERNAL ID',
    'AUTO GENERATE VERIFICATION CODE': 'AUTO GENERATE VERIFICATION CODE',
    'View registerd project tags': 'View registerd project tags',
    Recommendation: 'Recommendation',
    Upgrade: 'Upgrade',
    CHECK: 'CHECK',
    'Select Project': 'Select Project',
    'Select Organization': 'Select Organization',
    'CREATE AUTO': 'CREATE AUTO',
    'CREATE EMPTY REPORT': 'CREATE EMPTY REPORT',
    NEW: 'NEW',
    EDIT: 'EDIT',
    'Re-generate': 'Re-generate',
    DOWNLOAD_PDF: 'Download PDF',
    'VERIFY GITHUB USER': 'LINK GITHUB',
    RESYNC: 'RESYNC',
    'OPEN INSTALL PAGE': 'Open install page',
  },
  help: {
    'GITHUB APP AUTH FLOW':
      'To use GitHub App authentication, install the GitHub App to the target organization before running a scan. After saving, run "LINK GITHUB" and complete OAuth authorization on GitHub as the setting user.',
  },
  menu: {
    Home: 'Home',
    Project: 'Project',
    Report: 'Report',
    'Access Denied': 'Access Denied',
    Dashboard: 'Dashboard',
    Finding: 'Finding',
    'Data Sources': 'Data Sources',
    Settings: 'Settings',
    Operation: 'Operation',
    Alert: 'Alert',
    AWS: 'AWS',
    Azure: 'Azure',
    Google: 'Google',
    Diagnosis: 'Diagnosis',
    OSINT: 'OSINT',
    Code: 'Code',
    IAM: 'IAM',
    'Organization IAM': 'Org IAM',
    Analysis: 'Analysis',
    Admin: 'Admin',
    Organization: 'Organization',
  },
  submenu: {
    Dashboard: 'Dashboard',
    Resource: 'Resource', // Finding
    Finding: 'Finding', // Finding
    Setting: 'Setting', // Finding, Project
    Alert: 'Alert', // Alert
    Condition: 'Condition', // Alert
    Rule: 'Rule', // Alert
    Notification: 'Notification', // Alert
    AWS: 'AWS', // AWS
    'AWS DataSource': 'AWS DataSource', // AWS
    Azure: 'Azure',
    'Azure DataSource': 'Azure DataSource',
    GCP: 'GCP',
    'GCP DataSource': 'GCP DataSource',
    WPScan: 'WPScan', // Diagnosis
    Portscan: 'Portscan', // Diagnosis
    'Portscan Target': 'Portscan Target', // Diagnosis
    'Application Scan': 'Application Scan', // Diagnosis
    'Application Scan Basic Setting': 'Application Scan Basic Setting', // Diagnosis
    OSINT: 'OSINT',
    'OSINT DataSource': 'OSINT DataSource',
    GitHub: 'GitHub',
    'GitHub App': 'GitHub App',
    User: 'User', // IAM
    'User Reservation': 'User Reservation', //IAM
    Role: 'Role', // IAM
    Policy: 'Policy', // IAM
    AccessToken: 'AccessToken', // IAM
    AttackFlow: 'AttackFlow', // Analysis
    FindingSummary: 'Finding Summary', // Analysis
    NewProject: 'New', // Project
    ProjectSelect: 'Select Project',
    OrganizationNotificationProjectSelect: 'Select Notification Projects',
    OrganizationNotificationName: 'Organization Notification Name:',
    ProjectSetting: 'Setting', // Project
    'New Organization': 'New Organization',
    'Organization Setting': 'Organization Setting',
    OrganizationInvitation: 'Organization Invitation',
    OrganizationSelect: 'Select Organization',
    ProjectInvitation: 'Project Invitation',
    OrganizationProject: 'Project List',
    Profile: 'Profile',
    Menu: 'Menu',
    'Admin User': 'Admin User',
    ReportFinding: 'Report Finding',
    Report: 'Report',
  },
  item: {
    '': '',
    AccountID: 'AccountID',
    Action: 'Action',
    'Action Pattern': 'Action Pattern',
    Activate: 'Activate',
    'Alert ID': 'Alert ID',
    'Alert Condition ID': 'Alert Condition ID',
    'Alert Rule ID': 'Alert Rule ID',
    'Project ID': 'Project ID',
    'And Or': 'And Or',
    'Application Scan ID': 'Application Scan ID',
    'Application Scan Basic Setting ID': 'Application Scan Basic Setting ID',
    'Assume Role': 'Assume Role',
    'AWS ID': 'AWS ID',
    'AWS Account ID': 'AWS Account ID',
    'Azure ID': 'Azure ID',
    'Base URL': 'Base URL',
    Created: 'Created',
    'Custom Message': 'Custom Message  (Optional)',
    Channel: 'Channel (Optional)',
    CheckPoint: 'CheckPoint',
    'Data Source': 'Data Source',
    'Data Source ID': 'DataSource ID',
    'Detect Word': 'Detect Word',
    Description: 'Description',
    'Dependency Setting': 'Dependency Setting',
    'Dependency Status': 'Dependency Status',
    Duration: 'Duration',
    Enabled: 'Enabled',
    English: 'English',
    'Expired At': 'Expired At',
    'External ID': 'External ID',
    'External Link': 'External Link',
    'Finding Count': 'Finding Count',
    'Finding ID': 'Finding ID',
    Findings: 'Findings',
    Format: 'Formmat',
    FromDate: 'FromDate',
    'GCP ID': 'GCP ID',
    'GCP Project': 'GCP Project',
    'GCP ProjectID': 'GCP ProjectID',
    'Auth Mode': 'Auth Mode',
    Auth: 'Auth',
    'GitHub Setting': 'GitHub Setting',
    'GitHub Setting ID': 'GitHub Setting ID',
    GitHubUser: 'GitHubUser',
    'Installation ID': 'Installation ID',
    'Verified GitHub User': 'Verified GitHub User',
    'GitHub Setting User': 'Setting User (GitHub User)',
    'Verified At': 'Verified At',
    'Verification Status': 'Verification Status',
    'GitHub App Status': 'GitHub App Status',
    Unverified: 'Unverified',
    Verified: 'Verified',
    'Verification Failed': 'Verification Failed',
    'GitHub App Link Success': 'Linked',
    'GitHub App Link Failed': 'Link Failed',
    'GitHub App Link Pending': 'GitHub Link Pending',
    'GitHub App Link Pending Action Prefix': 'Run ',
    'GitHub App Link Pending Action Link': 'LINK GITHUB',
    'GitHub App Link Pending Action Suffix': '.',
    'GitHub User Verification Pending': 'GitHub Link Pending',
    'GitHub Setting ID Suffix': ' (GitHub Setting ID: {id})',
    'GitHub User Verification Completed': 'GitHub linking has been completed.',
    'GitHub User Verification Session Expired':
      'GitHub linking could not be completed because the session expired.',
    'GitHub User Verification Unauthorized':
      'GitHub linking failed. Please check the RISKEN project permission.',
    'GitHub User Verification Failed':
      'GitHub linking failed. Please check the GitHub permission or GitHub App setting.',
    'GitHub App Verified': 'GitHub App verification has been completed.',
    'GitHub App Verification Failed': 'GitHub App verification failed.',
    'GitHub App Installation Installed': 'GitHub App is installed.',
    'GitHub App Installation Not Installed': 'GitHub App is not installed.',
    'GitHub App Installation Check Failed':
      'Could not check the GitHub App installation status.',
    'GitHub App Installation Installed Message':
      'Run LINK GITHUB to complete the scan setting.',
    'GitHub App Installation Not Installed Message':
      'The GitHub App is not installed to the target organization or user. Ask the organization administrator to confirm the installation.',
    'GitHub App Installation Open Install Page':
      'Open GitHub App installation page',
    'GitHub App Installation Check Failed Message':
      'Check the GitHub App setting or the connection to the GitHub API.',
    'Request Failed Please Check Setting':
      'Request failed. Please check the setting.',
    'Unexpected Error Occurred': 'Unexpected error occurred.',
    'Session Expired Please Sign In Again':
      'Session expired. Please sign in again.',
    'Repository Count': 'Repository Count',
    'Target Repository List': 'Target Repository List',
    'GitHub App Install Page Lead':
      'This is the initial setup for an organization administrator or user owner. After installation, continue the scan setup from the GitHub setting page.',
    'GitHub App Install Section Title': 'Install GitHub App',
    'GitHub App Install Section Lead':
      'Review the following items, then open the GitHub App installation page.',
    'GitHub App Install Owner Notice Primary':
      'Only the owner of the target GitHub organization, or the target user account owner, can install the GitHub App.',
    'GitHub App Install Owner Notice Secondary':
      'If you do not have permission, ask the organization owner to install it.',
    'GitHub App Install Checklist Owner':
      'You have owner permission for the target organization or user account.',
    'GitHub App Install Checklist Target':
      'Select the target organization or user on GitHub.',
    'GitHub App Install Checklist After':
      'After installation, save the GitHub App setting and run LINK GITHUB from the GitHub setting page.',
    'GitHub App Install Checklist After Before Link':
      'After installation, save the GitHub App setting and run LINK GITHUB from the ',
    'GitHub App Install Checklist After Link Text': 'GitHub setting page',
    'GitHub App Install Checklist After After Link': '.',
    'GitHub App Install Before Open Note':
      'The installation page opens on GitHub.',
    'Gitleaks Setting': 'Gitleaks Setting',
    'AI Scan': 'AI scan',
    'Gitleaks AI Scan Hint':
      'Enable AI classification to identify false positives and dummy values.',
    'Gitleaks AI Scan Save Error':
      'Could not confirm the AI scan setting was saved.',
    'Gitleaks Status': 'Gitleaks Status',
    'CodeScan Setting': 'CodeScan Setting',
    'CodeScan Status': 'CodeScan Status',
    'Google Data Source': 'Google Data Source',
    'Google Data Source ID': 'Google Data Source ID',
    Keyword: 'Keyword',
    ID: 'ID',
    Japanese: 'Japanese',
    Joined: 'Joined',
    'Not Joined': 'Not Joined',
    Link: 'Link',
    'Last Updated User': 'Last Updated User',
    'MAX Score': 'MAX Score',
    'Max Depth': 'MAX Depth',
    'Max Children': 'MAX Children',
    Name: 'Name',
    'Name space': 'Name space',
    Namespace: 'Namespace',
    'Report Name': 'Report Name',
    'Report Name Placeholder': 'e.g. AWS Security Report 2025-01-01',
    'AI Report': 'AI Report',
    'AI Prompt': 'AI Prompt',
    'Report prompt by AI': 'e.g. Create a report about AWS findings.',
    Edit: 'Edit',
    Preview: 'Preview',
    'Content (Markdown)': 'Content (Markdown)',
    'Enter report content in Markdown format':
      'Enter report content in Markdown format',
    Optional: 'Optional',
    'Notification ID': 'Notification ID',
    'Organization Notification ID': 'Org Notification ID',
    'Notification Language': 'Notification Language',
    'Notification throttle': 'Notification throttle',
    'Suppression time': 'Suppression time',
    'Last notified at': 'Last notified at',
    'Original Score': 'Original Score',
    'OSINT ID': 'OSINT ID',
    'OSINT Relation ID': 'OSINT Reration ID',
    Passed: 'Passed',
    'Archived By': 'Archived By',
    PersonalAccessToken: 'PersonalAccessToken',
    Policies: 'Policies',
    'Policy Name': 'Policy Name',
    'Portscan Setting ID': 'Portscan Setting ID',
    'Portscan Target ID': 'Portscan Target ID',
    Recommend: 'Recommend',
    Recommendation: 'Recommendation',
    'Recommend ID': 'Recommend ID',
    Risk: 'Risk',
    Repository: 'Repository',
    RepositoryPattern: 'RepositoryPattern',
    Reserved: 'Reserved',
    'Resource Name': 'Resource Name',
    'Resource Pattern': 'Resource Pattern',
    Resource: 'Resource',
    'Resource ID': 'Resource ID',
    ResourceName: 'ResourceName',
    ResourceType: 'ResourceType',
    'Resource Type': 'Resource Type',
    Roles: 'Roles',
    Rules: 'Rules',
    ScanAt: 'ScanAt',
    ScanType: 'ScanType',
    'Scan Public Repository': 'Scan Public Repository',
    'Scan Internal Repository': 'Scan Internal Repository',
    'Scan Private Repository': 'Scan Private Repository',
    'Score Coefficient': 'Score Coefficient',
    Score: 'Score',
    'Setting Detail': 'Setting Detail',
    Severity: 'Severity',
    Status: 'Status',
    'Status Detail': 'Status Detail',
    'Subscription ID': 'Subscription ID',
    'Sum Score': 'Sum Score',
    Tag: 'Tag',
    Tags: 'Tags',
    'Target URL': 'Target URL',
    Target: 'Target',
    TargetResource: 'TargetResource',
    ToDate: 'ToDate',
    Token: 'Token',
    Type: 'Type',
    Updated: 'Updated',
    'UpdatedAt Range': 'UpdatedAt Range',
    User: 'User',
    'User Key': 'User Key',
    'Verification Code': 'Verification Code',
    'Webhook URL': 'Webhook URL',
    'WPScan Setting ID': 'WPScan Setting ID',
    'WPScan Force':
      'Do not check if the target is running WordPress or returns a 403',
    'WPScan Random User Agent': 'Use a random user-agent for each scan',
    'WPScan WP Content Dir':
      'The wp-content directory if custom or not detected, such as "wp-content"',
    Project: 'Project',
    Organization: 'Organization',
    Membership: 'Membership',
  },
  version: {
    version: 'version',
    latest: 'latest',
    old: 'old',
  },
  action: {
    '': '',
    'Activate Finding': 'Activate Finding',
    Activate: 'Activate',
    'Activate selected findings': 'Activate selected findings',
    'Analyze Alert': 'Analyze Alert',
    'Analyze Attack Flow': 'Analyze Attack Flow',
    'Archive Finding': 'Archive Finding',
    'Archive selected findings': 'Archive selected findings',
    'Attach DataSource': 'Attach DataSource',
    Deactivate: 'Deactivate',
    'Delete Finding': 'Delete Finding',
    'Delete Item': 'Delete Item',
    'Delete selected findings': 'Delete selected findings',
    'Detach DataSource': 'Detach DataSource',
    'Download selected findings CSV': 'Download selected findings CSV',
    'Edit Item': 'Edit Item',
    'Enable Dependency': 'Enable Dependency',
    'Enable Gitleaks': 'Enable Gitleaks',
    'Enable CodeScan': 'Enable CodeScan',
    'Pend Finding': 'Pend Finding',
    'Pend selected findings': 'Pend selected findings',
    Pending: 'Pending',
    'Resource Map': 'Resource Map',
    Scan: 'Scan',
    'See findings': 'See findings',
    'View DataSource': 'View DataSource',
    'View Finding': 'View Finding',
    'View Item': 'View Item',
    'Test Notification': 'Test Notification',
    'Disable Admin': 'Disable Admin',
    'Delete Invitation': 'Delete Invitation',
    'Accept Invitation': 'Accept Invitation',
    'Reject Invitation': 'Reject Invitation',
    'Visit Project': 'Visit Project',
  },
  message: {
    'Report saved successfully': 'Report saved successfully',
    'No content to preview': 'No content to preview',
    'Report created successfully': 'Report created successfully',
    'Report created and AI generation started':
      'Report created and AI generation started',
    'Select a report to edit': 'Select a report to edit',
    'AI will generate report content automatically':
      'AI will generate report content automatically (It may take 5-10 minutes)',
    'Do you really want to delete this?': 'Do you really want to delete this?',
    'Let us start by selecting a project.':
      'Let us start by selecting a project.',
    'Please select an organization': 'Please select an organization',
    'You need to select a project to continue.':
      'You need to select a project to continue.',
    'You need to select an organization to continue.':
      'You need to select an organization to continue.',
    'Disabling DataSource will cause your unsaved configuration to be lost. Do you want to continue?':
      'Disabling DataSource will cause your unsaved configuration to be lost. Do you want to continue?',
    'Do you want to archive this?': 'Do you want to archive this?',
    'Do you want to update PENDING this?':
      'Do you want to update PENDING this?',
    'Do you really want to detach this?': 'Do you really want to detach this?',
    'Do you want to send a test notification?':
      'Do you want to send a test notification?',
    'REQUEST PROJECT ROLE COMPLETED': 'REQUEST PROJECT ROLE COMPLETED',
    'Do you want to disable admin?': 'Do you want to disable admin?',
    'Accept organization invitation confirm':
      'Do you want to accept the invitation to organization "{name}"?',
    'Reject organization invitation confirm':
      'Do you want to reject the invitation to organization "{name}"?',
    'Accepted organization invitation':
      'Accepted invitation to organization "{name}".',
    'Rejected organization invitation':
      'Rejected invitation to organization "{name}".',
  },
  error: {
    'Sorry, Please access again after a while.':
      'Sorry, The server is under heavy load... Please access again after a while.',
    'Session expired. Please return to the HOME screen and try accessing again. If this is your first time accessing the project, please REQUEST PROJECT ROLE with the administrator.':
      'Session expired. Please return to the HOME screen and try accessing again.\n If this is your first time accessing the project, please `REQUEST PROJECT ROLE` from the administrator.',
    'Sorry, page not found': 'Sorry, page not found',
    'Project not selected. Click [P] on the menu bar on the screen and select a project.':
      'Project not selected. Click [P] on the menu bar on the screen and select a project.',
  },
  view: {
    dashboard: {
      Status: 'Status',
      Category: 'Category',
      // Status
      'There is nothing to display.': 'There is nothing to display.',
      'You need to configure some settings 🔜':
        'You need to configure some settings 🔜',
      'No problem. 👌': 'No problem. 👌',
      'Need to check a few things. 👀': 'Need to check a few things. 👀',
      'There are some problems... 😥': 'There are some problems... 😥',
      'We have a lot of problems... 🙀': 'We have a lot of problems... 🙀',
      'Action required ....': 'Action required ....',
      'High score findings ': 'High score findings ',
      'Settings coverage...': 'Settings coverage...',
      // Tutorial Dialog
      'SETTING TUTORIAL': 'SETTING TUTORIAL',
      '1. User invited': '1. User invited',
      '2. Setting data sources(≒ Store some findings)':
        '2. Setting data sources(≒ Store some findings)',
      '3. Setting alert condition': '3. Setting alert condition',
      '4. Setting alert rule': '4. Setting alert rule',
      '5. Setting alert notification': '5. Setting alert notification',
    },
    finding: {
      ResourceMap: 'Resource Map',
      ACTIVE: 'ACTIVE',
      ARCHIVE: 'ARCHIVE',
      ALL: 'ALL',
      'Active Only': 'Active Only',
      'If you set a `Score Coefficient`, the score will be ':
        'If you set a `Score Coefficient`, the score will be ',
      recalculated: 'recalculated',
      ' against the Resource Name Base Score. The score can be adjusted according to the actual risk of each resource.':
        "against the Resource Name's Base Score. The score can be adjusted according to the actual risk of each resource.",
      'False Positive': 'Check if Finding is a false positive',
      SearchHistory: 'SearchHistory',
      PopularSearch: {
        label: {
          ALL: 'ALL',
          HighScore: 'HighScore',
          AWS: 'AWS',
          GCP: 'GCP',
          Azure: 'Azure',
          SecretKey: 'SecretKey',
          WordPress: 'WordPress',
          IAM: 'IAM',
          PublicFacing: 'PublicFacing',
        },
        tooltip: {
          ALL: 'Search all Findings',
          Azure: 'Search for Azure-related Findings',
          HighScore: 'Search high scores Findings',
          AWS: 'Search for AWS-related Findings',
          GCP: 'Search for GCP-related Findings',
          SecretKey: 'Search for secret keys',
          WordPress: 'Search for WordPress',
          IAM: 'Search for IAM-related Findings',
          PublicFacing: 'Search for resources exposed to the internet',
        },
      },
    },
    ai: {
      'Generative AI Title': 'Generative AI Summary',
      'Chat Title': 'Chat with AI',
      'Chat Greeting': 'Hello✋️ I am RISKEN AI. How can I help you today?',
      'Type your message...': 'Type your message...',
    },
    alert: {
      'Active Only': 'Active Only',
      'Enabled Only': 'Enabled Only',
      'Alert Findings': 'Alert Findings',
      AlertHistory: 'AlertHistory',
      created: 'created',
      updated: 'updated',
      deleted: 'deleted',
      'Show options': 'Show options',
      'Currently, the following webhook URL (masked) is registered. If webhook_url is blank when editing, it will be not updated.':
        'Currently, the following webhook URL (masked) is registered. If webhook_url is blank when editing, it will be not updated.',
      'The specific channel setting is ': 'The specific channel setting is ',
      deprecated: 'deprecated',
      '... It is recommended to use the default channels.':
        '... It is recommended to use the default channels.',
      'The next notification will be after':
        'The next notification will be after',
      'Organization notification relations':
        'Organization notification relations',
      'Organization notification projects':
        'Organization notification projects',
      'Never notified': 'Never notified',
      seconds: '{seconds} seconds',
      minutes: '{count} minutes',
      hours: '{count} hours',
      days: '{count} days',
      'No suppression': 'None',
      'Multiple suppression settings': 'Multiple settings',
      'Notification target updated': 'Notification target project updated.',
      'Failed to update notification': 'Failed to update notification.',
      'Failed to update notification target':
        'Failed to update notification target project.',
      'Notification cache updated': 'Notification cache updated.',
      'Failed to update notification cache':
        'Failed to update notification cache.',
      'Some notification settings may have been updated':
        'Some settings were updated before the save failed. Review the current settings and try again.',
      'Failed to load notification relations':
        'Failed to load organization notification settings.',
      'If you want to check the alert rule conditions, you can use the ANALYZE button to see the related findings.':
        'If you want to check the alert rule conditions, you can use the ANALYZE button to see the related findings.',
      'Running ANALYZE will move to the alert screen.':
        'Running ANALYZE will move to the alert screen.',
      'Please specify the channel ID for notifications.':
        'Please specify the channel ID for notifications.',
      '(You need to add the Slack App to the desired channel in advance.)':
        '(You need to add the Slack App to the desired channel in advance.)',
      'Please specify the Slack Webhook URL.':
        'Please specify the Slack Webhook URL.',
      '(You need to issue the URL in advance.)':
        '(You need to issue the URL in advance.)',
      'severity mention explanation':
        'By inserting &lt;&#64;severity&gt;, users will be mentioned based on the severity of the vulnerability.',
    },
    report: {
      'All Data Source': 'All Data Source',
      'Number of Finding': 'Number of Finding',
      'Finding Transition': 'Finding Transition',
      'Finding Summary': 'Finding Summary',
      'Per Category': 'Per Category',
      'Per Severity': 'Per Severity',
    },
    project: {
      'Project Tag': 'Project Tag',
    },
    iam: {
      'About User Reservation': 'About User Reservation',
      'Please select one or more roles. If you do not select any role, the user will be ':
        'Please select one or more roles. If you do not select any role, the user will be ',
      removed: 'removed',
      'from the project.': 'from the project.',
      'Make sure to copy your access token now. You won’t be able to see it again!':
        'Make sure to copy your access token now. You won’t be able to see it again!',
      'No users found for your search condition.':
        'No users found for your search condition.',
      'To reserve a user with a user key in the search condition, press the RESERVE button.':
        'To reserve a user with a user key in the search condition, press the RESERVE button.',
      'User Reservation Description': `Roles can be reserved for new users.
        New users will be assigned to the reserved roles when they access the system.
        For existing users, please attach the role from the user screen.
`,
    },
    gcp: {
      'Register the verification code in the label of your GCP project with the key `risken`.':
        'Register the verification code in the label of your GCP project with the key `risken`.',
    },
    aws: {
      'No data ...': 'No data ...',
    },
    azure: {
      'Register the verification code in the tag of your Azure subscrption with the key `risken`.':
        'Register the verification code in the tag of your Azure subscrption with the key `risken`.',
    },
    osint: {
      'Activate DataSource': 'Activate DataSource',
    },
    code: {
      'Repository List': 'Repository List',
    },
    triage: {
      description: 'Triage evaluation is based on SSVC 2.0 Decision Tree',
      decision_model: 'Deployer Decision Model',
      items: {
        exploitation: {
          title: 'Exploitation',
          description: 'Vulnerability exploitation potential',
        },
        system_exposure: {
          title: 'System Exposure',
          description: 'Level of system exposure',
        },
        utility: {
          title: 'Utility',
          description: 'Usefulness for attackers',
        },
        human_impact: {
          title: 'Human Impact',
          description: 'Safety and business impact',
        },
      },
    },
  },
}
export default en
