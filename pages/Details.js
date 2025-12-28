function TicketForm(csrfToken) {    
  return `
<div class="card p-4 shadow-sm">
  <div class="card-header bg-primary text-white">
    <h4 class="mb-0"><i class="bi bi-ticket-perforated me-2"></i>New Office Ticket</h4>
  </div>
  <div class="card-body">
    <form method="POST" action="/submit-ticket" enctype="multipart/form-data">
      <input type="hidden" name="_csrf" value="${csrfToken}">
      
      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label fw-bold">Employee ID <span class="text-danger">*</span></label>
          <input class="form-control" name="employeeId" required placeholder="e.g., EMP001234" maxlength="10">
          <div class="form-text">Your official Employee ID</div>
        </div>
        
        <div class="col-md-6 mb-3">
          <label class="form-label fw-bold">Employee Name <span class="text-danger">*</span></label>
          <input class="form-control" name="employeeName" required placeholder="Enter your full name">
        </div>
      </div>

      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label fw-bold">Department <span class="text-danger">*</span></label>
          <select class="form-select" name="department" id="department" required>
            <option value="">Select Department</option>
            <option value="accounts">Accounts</option>
            <option value="systems">IT Systems</option>
            <option value="hr">Human Resources</option>
            <option value="admin">Administration</option>
            <option value="facilities">Facilities</option>
          </select>
        </div>
        
        <div class="col-md-6 mb-3">
          <label class="form-label fw-bold">System/Asset Name</label>
          <input class="form-control" name="systemName" placeholder="e.g., Laptop-XYZ123, Printer-A101">
        </div>
      </div>

      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label fw-bold">Area/Substation <span class="text-danger">*</span></label>
          <select class="form-select" name="area" id="area" required>
            <option value="">Select Area</option>
            <option value="main-office">Main Office Block</option>
            <option value="substation-a">Substation A</option>
            <option value="substation-b">Substation B</option>
            <option value="warehouse">Warehouse</option>
            <option value="canteen">Canteen Area</option>
          </select>
        </div>
        
        <div class="col-md-6 mb-3">
          <label class="form-label fw-bold">Priority Level <span class="text-danger">*</span></label>
          <select class="form-select" name="priority" required>
            <option value="">Select Priority</option>
            <option value="low">Low (Routine)</option>
            <option value="medium">Medium (Within 24hrs)</option>
            <option value="high">High (Within 4hrs)</option>
            <option value="emergency">🚨 Emergency (Immediate)</option>
          </select>
        </div>
      </div>

      <div class="mb-4">
        <label class="form-label fw-bold">Issue Photo (Optional)</label>
        <input type="file" class="form-control" name="issuePhoto" accept="image/*" capture="environment">
        <div class="form-text">Take photo of the issue or upload from gallery (Max 5MB)</div>
      </div>

      <div class="mb-3">
        <label class="form-label fw-bold">Issue Description <span class="text-danger">*</span></label>
        <textarea class="form-control" name="description" rows="4" required 
                  placeholder="Describe the problem in detail... e.g., Printer not working, AC leaking, Network down etc."></textarea>
      </div>

      <button type="submit" class="btn btn-success w-100 btn-lg">
        <i class="bi bi-send me-2"></i>Raise Ticket
      </button>
    </form>

    <a href="/" class="btn btn-outline-secondary w-100 mt-3">← Back to Dashboard</a>
  </div>
</div>

<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css" rel="stylesheet">
<style>
  .card { max-width: 600px; margin: 0 auto; }
</style>
`;
}

module.exports = { TicketForm };
