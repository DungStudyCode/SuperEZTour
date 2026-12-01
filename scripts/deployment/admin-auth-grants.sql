BEGIN;
GRANT USAGE ON SCHEMA superez_admin TO superez_api_runtime;
GRANT SELECT, INSERT (id, email, display_name, role, password_hash, temporary_until),
  UPDATE (display_name, role, status, password_hash, temporary_until, temporary_consumed_at,
    credential_generation, record_version, updated_at)
  ON superez_admin.employees TO superez_api_runtime;
GRANT SELECT, INSERT (id, employee_id, token_digest, csrf_digest, restricted, credential_generation,
    created_at, last_activity_at, idle_until, absolute_until),
  UPDATE (last_activity_at, idle_until, revoked_at, revoke_reason)
  ON superez_admin.employee_sessions TO superez_api_runtime;
GRANT SELECT, INSERT, DELETE ON superez_admin.login_challenges TO superez_api_runtime;
GRANT INSERT (id, actor_id, target_id, event_type, outcome, request_id)
  ON superez_admin.employee_security_audit TO superez_api_runtime;
COMMIT;
