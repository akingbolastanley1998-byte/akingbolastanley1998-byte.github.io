{
  document.documentElement.classList.add('js')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const reveals = document.querySelectorAll('.reveal')
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in'))
    document.querySelectorAll('.diagram').forEach(d => d.classList.add('go'))
    document.querySelectorAll('[data-count]').forEach(b => { b.textContent = b.dataset.count })
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('in')
        obs.unobserve(e.target)
        if (e.target.matches && e.target.matches('[data-count]')) countUp(e.target)
        if (e.target.querySelectorAll) e.target.querySelectorAll('[data-count]').forEach(countUp)
        if (e.target.matches && e.target.matches('.diagram')) e.target.classList.add('go')
      }
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' })
    reveals.forEach(el => io.observe(el))
    const dio = new IntersectionObserver((entries, obs) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('go'); obs.unobserve(e.target) }
    }, { threshold: 0.3 })
    document.querySelectorAll('.diagram').forEach(d => dio.observe(d))
    document.querySelectorAll('[data-count]').forEach(b => { if (!b.closest('.reveal')) countUp(b) })
  }
  function countUp (el) {
    const target = +el.dataset.count, dur = 900, t0 = performance.now()
    function step (t) {
      const p = Math.min(1, (t - t0) / dur)
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)))
      if (p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
}
