// Edge function: delete-assessment
// Deletes assessment and its related storage assets in a single secured action

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }

  try {
    const { assessmentId } = await req.json()
    if (!assessmentId || typeof assessmentId !== 'string') {
      return new Response(JSON.stringify({ error: 'Invalid payload: assessmentId is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    // Authenticated client (RLS applies)
    const supabase = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })

    // Service role client for privileged operations (bypasses RLS)
    const admin = createClient(supabaseUrl, serviceRoleKey)

    // Verify user
    const { data: auth, error: authErr } = await supabase.auth.getUser()
    if (authErr || !auth?.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // Check role (must be admin)
    const { data: role, error: roleErr } = await supabase.rpc('current_user_role')
    if (roleErr || role !== 'admin') {
      return new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // Fetch assessment (admin client to avoid RLS surprises)
    const { data: assessment, error: getErr } = await admin
      .from('psychological_assessments')
      .select('id, assessment_data')
      .eq('id', assessmentId)
      .single()

    if (getErr || !assessment) {
      return new Response(JSON.stringify({ error: 'Assessment not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    const drawingPath: string | undefined = assessment?.assessment_data?.personalityBehavior?.drawing_image_path ?? undefined

    // Delete DB row first, then storage (to avoid orphan DB if storage fails)
    const { error: delRowErr } = await admin
      .from('psychological_assessments')
      .delete()
      .eq('id', assessmentId)

    if (delRowErr) {
      return new Response(JSON.stringify({ error: 'Failed to delete assessment' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      })
    }

    // Best-effort storage cleanup
    let storageResult: { removed?: string[]; error?: string } | undefined
    if (drawingPath) {
      const { error: storageErr } = await admin.storage.from('drawings').remove([drawingPath])
      storageResult = storageErr ? { error: storageErr.message } : { removed: [drawingPath] }
    }

    return new Response(
      JSON.stringify({ success: true, deletedId: assessmentId, storage: storageResult }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    )
  } catch (e) {
    console.error('delete-assessment error:', e)
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })
  }
})
