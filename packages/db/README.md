# @click26/db

Supabase access layer shared by both apps.

Schema lives in the Supabase project `recruitment-service` (eu-west-3):
`departments`, `jobs`, `profiles`, `applications`, `application_notes`, `status_history`.
RPCs: `submit_application()` and `update_application_status()`. Storage bucket: `cvs` (private, PDF only, 5 MB).

Use `createPublicClient()` in browser code and `createServerClient()` only in server code.
