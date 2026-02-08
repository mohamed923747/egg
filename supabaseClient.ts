import { createClient } from '@supabase/supabase-js';

// بيانات المشروع الخاصة بك
const SUPABASE_URL = 'https://hyihiueomisyvkgzcjss.supabase.co';
// ملاحظة: تأكد أن المفتاح أدناه هو المفتاح الصحيح (anon key) من Supabase
// عادةً ما يبدأ بـ eyJ... ولكن سأستخدم القيمة التي زودتني بها.
const SUPABASE_ANON_KEY = 'sb_publishable_3N6qcXBMoSW-NpDDsMnMSw_ack_KUWo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);