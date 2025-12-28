function SignupPage(csrfToken) {
  return `
  <h3>Signup</h3>
  <form method="POST" action="/signup">
    <input type="hidden" name="_csrf" value="${csrfToken}">
    <input name="username" placeholder="Username" required class="form-control mb-2">
    <input name="password" type="password" placeholder="Password" required class="form-control mb-2">
    <select name="role" class="form-control mb-2">
      <option value="user">User</option>
      <option disabled value="admin">Admin</option>
    </select>
    <button class="btn btn-success">Signup</button>
  </form>
`;
}
module.exports = { SignupPage };
