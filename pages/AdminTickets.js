function AdminTickets(list) {
  return `
  <h4>Admin – All Tickets</h4>

  ${list
    .map(
      (t) => `
  <form method="POST" action="/admin/update" class="card p-2 mb-2">
    <input type="hidden" name="id" value="${t.id}">
    <p>User: ${t.user}</p>
    <p>Dept: ${t.dept}</p>
    <p>Cabin: ${t.cabin}</p>
    <p>Issue: ${t.issue}</p>

    <select name="status" class="form-control mb-2">
      <option ${t.status === "Open" && "selected"}>Open</option>
      <option ${t.status === "In Progress" && "selected"}>In Progress</option>
      <option ${t.status === "Closed" && "selected"}>Closed</option>
    </select>

    <button class="btn btn-info">Update</button>
  </form>`
    )
    .join("")}
`;
}
module.exports = { AdminTickets };
