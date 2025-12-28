 function DashboardPage(username) {
  return `
<div class="card p-4 shadow-sm">

<h3 class="text-success">Welcome ${username}</h3>

<p>Please submit your details</p>

<a href="/submit-ticket" class="btn btn-primary mt-2">Enter Details of issue</a>

<a href="/logout" class="btn btn-link mt-2">Logout</a>

</div>
`;
}
module.exports = { DashboardPage };