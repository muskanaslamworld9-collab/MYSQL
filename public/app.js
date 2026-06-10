let allRequests = [];

async function init() {
  console.log('Loading dashboard...');
  await fetchStats();
  await fetchRequests();
}

async function fetchStats() {
  try {
    const res = await fetch('/api/stats');
    const stats = await res.json();
    
    document.getElementById('total').textContent = stats.total_requests || 0;
    document.getElementById('new').textContent = stats.new_count || 0;
    document.getElementById('progress').textContent = stats.in_progress || 0;
    document.getElementById('resolved').textContent = stats.resolved || 0;
    
    // Add more stats elements if needed
    console.log('Stats loaded:', stats);
  } catch (err) {
    console.error('Error fetching stats:', err);
  }
}

async function fetchRequests() {
  try {
    const res = await fetch('/api/requests');
    allRequests = await res.json();
    renderTable(allRequests);
    console.log('Requests loaded:', allRequests.length);
  } catch (err) {
    console.error('Error fetching requests:', err);
  }
}

function renderTable(data) {
  const tbody = document.getElementById('tableBody');
  
  if (!data || data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8">No data found</td></tr>';
    return;
  }

  tbody.innerHTML = data.slice(0, 50).map(req => `
    <tr>
      <td>#${req.RequestID}</td>
      <td>${req.RequestCategory}</td>
      <td><span class="status-badge status-${req.Status}">${req.Status}</span></td>
      <td>${req.RequesterName || 'N/A'}</td>
      <td>${req.ContactNumber || 'N/A'}</td>
      <td class="${getPriorityClass(req.PriorityScore)}">${req.PriorityScore || 0}</td>
      <td>${req.ReqLat || 0}, ${req.ReqLng || 0}</td>
      <td>${req.RequestTimestamp ? new Date(req.RequestTimestamp).toLocaleDateString() : 'N/A'}</td>
    </tr>
  `).join('');
}

function getPriorityClass(score) {
  if (!score) return 'priority-low';
  if (score >= 80) return 'priority-high';
  if (score >= 60) return 'priority-medium';
  return 'priority-low';
}

// Search & Filter
document.getElementById('search').addEventListener('input', filterData);
document.getElementById('filterStatus').addEventListener('change', filterData);

function filterData() {
  const search = document.getElementById('search').value.toLowerCase();
  const status = document.getElementById('filterStatus').value;

  const filtered = allRequests.filter(req => {
    const matchSearch = !search || 
      (req.RequesterName && req.RequesterName.toLowerCase().includes(search)) ||
      (req.RequestCategory && req.RequestCategory.toLowerCase().includes(search)) ||
      (req.Status && req.Status.toLowerCase().includes(search)) ||
      (req.ContactNumber && req.ContactNumber.includes(search));
    
    const matchStatus = !status || req.Status === status;
    
    return matchSearch && matchStatus;
  });

  renderTable(filtered);
}

init();