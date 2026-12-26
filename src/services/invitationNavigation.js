export function invitationQuery() {
  const id = new URLSearchParams(window.location.search).get('invitation');
  return id && /^[a-f0-9]{24}$/i.test(id) ? '?invitation=' + id : '';
}

export function afterSignIn() {
  const query = invitationQuery();
  return query ? '/invitations/' + query.split('=')[1] : '/trips';
}
