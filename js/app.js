const students = [
  {
    id: "U21/CPS/1012",
    jamb: "12345678",
    name: "Lawan Adamu Muhammad"
  },
  {
    id: "U21/CPS/001",
    jamb: "20235678901",
    name: "Abubakar Musa"
  },
  {
    id: "U21/CPS/002",
    jamb: "20235678902",
    name: "Fatima Ali"
  }
];

const locations = {
  "Faculty of Agriculture": { x: 850, y: 80 },
  "Faculty of Science": { x: 820, y: 160 },
  "NITDA Lab": { x: 1100, y: 170 },
  "Male Hostel": { x: 820, y: 330 },
  "School of Arts": { x: 560, y: 430 },
  "School of Sciences": { x: 320, y: 550 },
  "School of Education": { x: 320, y: 660 },
  Auditorium: { x: 280, y: 610 },
  "Main Gate": { x: 950, y: 700 }
};

const graph = {
  "Faculty of Agriculture": {
    "Faculty of Science": 100
  },
  "Faculty of Science": {
    "Faculty of Agriculture": 100,
    "NITDA Lab": 150,
    "Male Hostel": 200
  },
  "NITDA Lab": {
    "Faculty of Science": 150
  },
  "Male Hostel": {
    "Faculty of Science": 200,
    "School of Arts": 250
  },
  "School of Arts": {
    "Male Hostel": 250,
    "School of Sciences": 180,
    "Main Gate": 300
  },
  "School of Sciences": {
    "School of Arts": 180,
    "School of Education": 150,
    Auditorium: 100
  },
  "School of Education": {
    "School of Sciences": 150
  },
  Auditorium: {
    "School of Sciences": 100
  },
  "Main Gate": {
    "School of Arts": 300
  }
};

let deferredPrompt = null;

window.onload = () => {
  const start = document.getElementById("start");
  const destination = document.getElementById("destination");

  for (let place in locations) {
    start.innerHTML += `<option>${place}</option>`;
    destination.innerHTML += `<option>${place}</option>`;
  }

  const session = JSON.parse(localStorage.getItem("student"));
  if (session) {
    showDashboard(session);
  }
};

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredPrompt = event;
  document.getElementById('installBtn').classList.remove('hidden');
});

function promptInstall() {
  if (!deferredPrompt) {
    Swal.fire('Install', 'This app can be installed from your browser menu.', 'info');
    return;
  }

  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(choiceResult => {
    if (choiceResult.outcome === 'accepted') {
      Swal.fire('Installed!', 'FUGA Navigator has been added to your device.', 'success');
    } else {
      Swal.fire('Maybe later', 'You can install the app any time from your browser menu.', 'warning');
    }
    deferredPrompt = null;
    document.getElementById('installBtn').classList.add('hidden');
  });
}

function login() {
  const id = document.getElementById("studentId").value.trim();
  const jamb = document.getElementById("jambNumber").value.trim();
  const student = students.find(s => s.id === id && s.jamb === jamb);

  if (!id || !jamb) {
    Swal.fire('Missing info', 'Please enter your ID number and JAMB number.', 'warning');
    return;
  }

  if (student) {
    localStorage.setItem("student", JSON.stringify(student));
    showDashboard(student);
    Swal.fire('Welcome', `Hello ${student.name}, you are now signed in.`, 'success');
  } else {
    Swal.fire('Login failed', 'Invalid ID or JAMB number. Please try again.', 'error');
  }
}

function showDashboard(student) {
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("dashboard").style.display = "block";
  document.getElementById("studentName").textContent = student.name;
  document.getElementById("studentInfo").textContent = student.id;
}

function shortestPath(start, end) {
  const distances = {};
  const previous = {};
  const nodes = new Set();

  for (let node in graph) {
    distances[node] = Infinity;
    previous[node] = null;
    nodes.add(node);
  }

  distances[start] = 0;

  while (nodes.size) {
    let current = [...nodes].reduce((a, b) => (distances[a] < distances[b] ? a : b));
    nodes.delete(current);

    for (let neighbor in graph[current]) {
      const alt = distances[current] + graph[current][neighbor];
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = current;
      }
    }
  }

  const path = [];
  let current = end;

  while (current) {
    path.unshift(current);
    current = previous[current];
  }

  return {
    path,
    distance: distances[end]
  };
}

function findRoute() {
  const start = document.getElementById("start").value;
  const end = document.getElementById("destination").value;
  const route = shortestPath(start, end);

  if (!route.path.length || route.distance === Infinity) {
    Swal.fire('Route not found', 'There is no available path between these locations.', 'warning');
    document.getElementById("routePath").textContent = 'No route found';
    document.getElementById("distance").textContent = '';
    document.getElementById("time").textContent = '';
    return;
  }

  drawRoute(route.path);
  document.getElementById("routePath").textContent = route.path.join(' ➜ ');
  document.getElementById("distance").textContent = `Distance: ${route.distance} m`;
  document.getElementById("time").textContent = `Walking Time: ${Math.round(route.distance / 80)} mins`;
}

function drawRoute(path) {
  const map = document.getElementById("campusMap");
  const canvas = document.getElementById("routeCanvas");

  canvas.width = map.clientWidth;
  canvas.height = map.clientHeight;

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const scaleX = canvas.width / 1200;
  const scaleY = canvas.height / 795;

  ctx.beginPath();
  path.forEach((node, index) => {
    const p = locations[node];
    if (!p) return;
    if (index === 0) {
      ctx.moveTo(p.x * scaleX, p.y * scaleY);
    } else {
      ctx.lineTo(p.x * scaleX, p.y * scaleY);
    }
  });

  ctx.strokeStyle = '#d12f2f';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
}

function showMap() {
  document.getElementById('mapSection').scrollIntoView({ behavior: 'smooth' });
}

function openOnlineMap() {
  window.open('https://maps.google.com', '_blank');
}

function showAbout() {
  Swal.fire({
    title: 'About FUGA Navigator',
    html: `
      <p>Federal University Gashua Offline Campus Navigator.</p>
      <p>Designed for students to access routes, campus locations, and maps even when offline.</p>
      <p>Developed by Lawan Adamu Muhammad.</p>
    `,
    icon: 'info',
    confirmButtonText: 'Close'
  });
}

function logout() {
  Swal.fire({
    title: 'Logout',
    text: 'Are you sure you want to sign out?',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes, logout',
    cancelButtonText: 'Cancel'
  }).then(result => {
    if (result.isConfirmed) {
      localStorage.removeItem('student');
      location.reload();
    }
  });
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('active');
}