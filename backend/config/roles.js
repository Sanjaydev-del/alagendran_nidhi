const ROLES = {
  SUPERADMIN: 'superadmin',
  ADMIN: 'admin',
  USER: 'user'
};

const ROLE_LEVELS = {
  superadmin: 1,
  admin: 2,
  user: 3
};

const PERMISSIONS = {
  superadmin: {
    users:       ['view', 'create', 'edit', 'delete', 'assign_role'],
    customers:   ['view', 'create', 'edit', 'delete'],
    loans:       ['view', 'create', 'edit', 'delete', 'approve'],
    reports:     ['view', 'export', 'cross_branch'],
    settings:    ['view', 'edit'],
    branches:    ['view', 'create', 'edit', 'delete'],
    audit_logs:  ['view'],
    shares:      ['view', 'create', 'edit', 'delete'],
    savings:     ['view', 'create', 'edit', 'delete'],
    term_deposits:['view', 'create', 'edit', 'delete'],
    vouchers:    ['view', 'create', 'edit', 'delete'],
    grid:        ['view', 'export'],
    jl_referrals:['view', 'create', 'edit', 'delete'],
    jl_transactions:['view', 'create', 'edit', 'delete'],
    deposit_loans:['view', 'create', 'edit', 'delete'],
    dl_renewals: ['view', 'create', 'edit', 'delete'],
    property_loans:['view', 'create', 'edit', 'delete'],
    ol_transactions:['view', 'create', 'edit', 'delete'],
    jl_reports:  ['view', 'export']
  },
  admin: {
    users:       ['view', 'create', 'edit'],
    customers:   ['view', 'create', 'edit'],
    loans:       ['view', 'create', 'edit', 'approve'],
    reports:     ['view', 'export'],
    settings:    ['view', 'edit'],
    branches:    [],
    audit_logs:  ['view'],
    shares:      ['view', 'create', 'edit'],
    savings:     ['view', 'create', 'edit'],
    term_deposits:['view', 'create', 'edit'],
    vouchers:    ['view', 'create', 'edit'],
    grid:        ['view', 'export'],
    jl_referrals:['view', 'create', 'edit'],
    jl_transactions:['view', 'create', 'edit'],
    deposit_loans:['view', 'create', 'edit'],
    dl_renewals: ['view', 'create', 'edit'],
    property_loans:['view', 'create', 'edit'],
    ol_transactions:['view', 'create', 'edit'],
    jl_reports:  ['view', 'export']
  },
  user: {
    users:       [],
    customers:   ['view', 'create'],
    loans:       ['view', 'create'],
    reports:     ['view'],
    settings:    [],
    branches:    [],
    audit_logs:  [],
    shares:      ['view', 'create'],
    savings:     ['view', 'create'],
    term_deposits:['view', 'create'],
    vouchers:    ['view', 'create'],
    grid:        ['view'],
    jl_referrals:['view', 'create'],
    jl_transactions:['view', 'create'],
    deposit_loans:['view', 'create'],
    dl_renewals: ['view', 'create'],
    property_loans:['view', 'create'],
    ol_transactions:['view', 'create'],
    jl_reports:  ['view']
  }
};

const hasPermission = (role, module, action) => {
  return PERMISSIONS[role]?.[module]?.includes(action) ?? false;
};

module.exports = { ROLES, ROLE_LEVELS, PERMISSIONS, hasPermission };
