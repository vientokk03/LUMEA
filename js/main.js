// 아직 연결되지 않은 기능(검색·계정·결제·소식 신청)은 안내 문구만 보여 줍니다.
(function () {
  var toast = document.querySelector('.toast');
  var timer;

  function notify(message) {
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(function () { toast.hidden = true; }, 3000);
  }

  document.querySelectorAll('[data-soon]').forEach(function (button) {
    button.addEventListener('click', function () {
      notify(button.dataset.soon + ' 기능은 준비 중입니다.');
    });
  });

  var mail = document.getElementById('mail');

  function subscribe() {
    if (!mail.value || !mail.checkValidity()) {
      notify('이메일 주소를 확인해 주세요.');
      mail.focus();
      return;
    }
    notify('소식 신청 기능은 준비 중입니다. 입력하신 주소는 저장되지 않았습니다.');
  }

  document.getElementById('mail-submit').addEventListener('click', subscribe);
  mail.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') subscribe();
  });
})();

// 제품 영상: 화면에 보일 때만 소리 없이 재생합니다.
// 사용자가 직접 멈췄거나 '동작 줄이기' 설정이면 자동으로 재생하지 않습니다.
(function () {
  var video = document.querySelector('.product-video');
  if (!video || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var stoppedByUser = false;
  var pausingByScript = false;

  video.addEventListener('pause', function () {
    if (!pausingByScript) stoppedByUser = true;
    pausingByScript = false;
  });
  video.addEventListener('play', function () { stoppedByUser = false; });

  new IntersectionObserver(function (entries) {
    var visible = entries[entries.length - 1].intersectionRatio >= 0.4;
    if (visible && !stoppedByUser) {
      var playing = video.play();
      if (playing) playing.catch(function () {});
    } else if (!visible && !video.paused) {
      pausingByScript = true;
      video.pause();
    }
  }, { threshold: [0, 0.4] }).observe(video);
})();
