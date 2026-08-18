const startIcon = document.getElementById('startIcon');
const clock = document.getElementById('clock');

function updateClock() {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function launchWordle() {
  window.location.href = 'wordle/index.html';
}

startIcon.addEventListener('click', launchWordle);
startIcon.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    launchWordle();
  }
});

updateClock();
setInterval(updateClock, 1000);
