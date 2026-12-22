const db = supabase.createClient(
  'https://ydmgjwtofbpmfzrkykpu.supabase.co',
  'sb_publishable_cskQpTBbduJF9zTy2d1Vbw_2DCzkFj7');
const $ = id => document.getElementById(id);

function make(tag, text) {
  const el = document.createElement(tag);
  if (text) el.textContent = text; // textContent blocks injected code
  return el;
}

async function loadAnnouncements(canDelete) {
  const list = $('list');
  const { data, error } = await db.from('announcements')
    .select('*').order('created_at', { ascending: false }).limit(20);
  list.replaceChildren();
  if (error || !data.length) {
    const msg = make('p', error ? 'Could not load announcements. Check your internet and refresh.' : 'No announcements yet.');
    list.append(msg);
    return;
  }
  for (const a of data) {
    const card = make('article'); card.className = 'card';
    card.append(make('h3', a.title),
      make('time', new Date(a.created_at).toLocaleDateString('en-GB', { dateStyle: 'medium' })),
      make('p', a.message));
    if (a.file_path) {
      const link = make('a', 'View attachment');
      link.href = db.storage.from('announcements').getPublicUrl(a.file_path).data.publicUrl;
      link.target = '_blank';
      card.append(link);
    }
    if (canDelete) {
      const del = make('button', 'Delete'); del.className = 'link';
      del.onclick = async () => {
        if (!confirm('Delete "' + a.title + '"?')) return;
        const { error } = await db.from('announcements').delete().eq('id', a.id);
        if (error) return alert(error.message);
        if (a.file_path) await db.storage.from('announcements').remove([a.file_path]);
        loadAnnouncements(true);
      };
      card.append(del);
    }
    list.append(card);
  }
}
