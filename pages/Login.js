 function LoginPage(csrfToken) {
  return `
<h3 class="text-center mb-3 text-primary">Secure Login</h3>

<form method="POST" action="/login" class="card p-4 shadow-sm">

<input type="hidden" name="_csrf" value="${csrfToken}">

<div class="mb-3">
<label>Username</label>
<input class="form-control" name="username" required>
</div>

<div class="mb-3">
<label>Password</label>
<input type="password" class="form-control" name="password" required>
</div>

<button class="btn btn-primary w-80">Login</button>
</form>
`;
}
module.exports = { LoginPage };
