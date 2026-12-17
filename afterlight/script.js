(() => {
  'use strict'

  const DEDICATION_KEY = 'MDCMA26303247F2A9C'
  const normalise = (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, '')
  const gate = document.getElementById('gate-screen')
  const experience = document.getElementById('experience')
  const form = document.getElementById('key-form')
  const input = document.getElementById('dedication-key')
  const error = document.getElementById('key-error')
  const button = document.getElementById('unlock-button')
  const wash = document.getElementById('verification-wash')

  // Desktop pointer movement gently nudges the distant nebulae; touch layouts stay still.
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  if (finePointer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let pointerFrame = 0
    document.addEventListener('pointermove', (event) => {
      if (pointerFrame) return
      pointerFrame = requestAnimationFrame(() => {
        const x = (event.clientX / window.innerWidth - 0.5) * 13
        const y = (event.clientY / window.innerHeight - 0.5) * 11
        document.documentElement.style.setProperty('--pointer-x', `${x.toFixed(1)}px`)
        document.documentElement.style.setProperty('--pointer-y', `${y.toFixed(1)}px`)
        pointerFrame = 0
      })
    }, { passive: true })
  }

  function createStarfield(canvas, dense = false) {
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return
    let width = 0
    let height = 0
    let stars = []
    let shootingStars = []
    let frame = 0
    let lastFrame = 0
    let nextShootingStar = 5200 + Math.random() * 5600
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6)
      width = canvas.clientWidth || window.innerWidth
      height = canvas.clientHeight || window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      const idealCount = Math.floor((width * height) / (dense ? 7700 : 10500))
      const count = Math.min(dense ? 145 : 205, Math.max(72, idealCount))
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.15 + 0.2,
        alpha: Math.random() * 0.48 + 0.16,
        drift: Math.random() * 0.13 + 0.025,
        driftX: (Math.random() - 0.5) * 0.035,
        speed: Math.random() * 0.7 + 0.16,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    function draw(time = 0) {
      if (document.hidden) { frame = 0; return }
      if (!reduced && time - lastFrame < 32) {
        frame = requestAnimationFrame(draw)
        return
      }
      const elapsed = Math.min(time - (lastFrame || time), 48)
      lastFrame = time
      context.clearRect(0, 0, width, height)
      stars.forEach((star) => {
        if (!reduced) {
          star.y -= star.drift * elapsed * 0.035
          star.x += star.driftX * elapsed
          if (star.y < -2) { star.y = height + 2; star.x = Math.random() * width }
          if (star.x < -2) star.x = width + 2
          if (star.x > width + 2) star.x = -2
        }
        const alpha = reduced ? star.alpha : star.alpha * (0.58 + Math.sin(time * 0.0005 * star.speed + star.phase) * 0.38)
        context.beginPath()
        context.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        context.fillStyle = `rgba(222, 231, 250, ${alpha})`
        context.fill()
      })

      if (!reduced) {
        if (time > nextShootingStar && shootingStars.length < 1) {
          shootingStars.push({
            x: Math.random() * width * 0.72 + width * 0.12,
            y: Math.random() * height * 0.42,
            vx: -(2.5 + Math.random() * 2.4),
            vy: 1.15 + Math.random() * 1.2,
            life: 0,
            maxLife: 42 + Math.random() * 20,
          })
          nextShootingStar = time + 7200 + Math.random() * 8000
        }
        shootingStars = shootingStars.filter((meteor) => {
          meteor.x += meteor.vx
          meteor.y += meteor.vy
          meteor.life += 1
          const strength = Math.sin((meteor.life / meteor.maxLife) * Math.PI)
          context.beginPath()
          context.moveTo(meteor.x, meteor.y)
          context.lineTo(meteor.x - meteor.vx * 13, meteor.y - meteor.vy * 13)
          context.strokeStyle = `rgba(224, 231, 250, ${Math.max(0, strength * 0.72)})`
          context.lineWidth = 1.2
          context.stroke()
          return meteor.life < meteor.maxLife
        })
        frame = requestAnimationFrame(draw)
      }
    }

    function handleVisibility() {
      if (document.hidden) {
        if (frame) cancelAnimationFrame(frame)
        frame = 0
      } else if (!reduced && !frame) {
        lastFrame = 0
        frame = requestAnimationFrame(draw)
      }
    }

    resize()
    draw(0)
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }

  const cleanupGateStars = createStarfield(document.getElementById('gate-stars'), true)
  let cleanupPageStars = null

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (normalise(input.value) !== DEDICATION_KEY) {
      error.hidden = false
      input.setAttribute('aria-invalid', 'true')
      input.focus()
      return
    }
    error.hidden = true
    input.removeAttribute('aria-invalid')
    button.disabled = true
    button.innerHTML = '<span class="button-spinner"></span> VERIFYING COORDINATES'
    wash.hidden = false
    window.setTimeout(() => {
      gate.hidden = true
      experience.hidden = false
      document.body.classList.add('unlocked')
      if (typeof cleanupGateStars === 'function') cleanupGateStars()
      cleanupPageStars = createStarfield(document.getElementById('page-stars'))
      initialiseReveals()
      initialiseProgress()
      window.scrollTo(0, 0)
    }, 1450)
  })

  input.addEventListener('input', () => {
    error.hidden = true
    input.removeAttribute('aria-invalid')
  })

  function initialiseReveals() {
    const revealItems = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          currentObserver.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' })
    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`
      observer.observe(item)
    })
  }

  function initialiseProgress() {
    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0
      document.documentElement.style.setProperty('--scroll-progress', `${progress}%`)
      document.documentElement.style.setProperty('--ambient-scroll', `${-Math.min(window.scrollY * 0.018, 150)}px`)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
  }

  // Interactive constellation puzzle: tap four small stars from left to right.
  const puzzleNodes = [...document.querySelectorAll('.map-node')]
  const puzzleLine = document.getElementById('puzzle-line')
  const puzzleReset = document.getElementById('puzzle-reset')
  const mapComplete = document.getElementById('map-complete')
  let connected = []
  const nodePoints = [[14, 58], [28, 45], [42, 55], [57, 30]]

  function refreshPuzzle() {
    puzzleNodes.forEach((node, index) => node.classList.toggle('is-connected', connected.includes(index)))
    puzzleLine.setAttribute('points', connected.map((index) => nodePoints[index].join(',')).join(' '))
    puzzleReset.innerHTML = connected.length === 4 ? 'SOLVED · TRY AGAIN <span>↻</span>' : `${connected.length} / 4 CONNECTED <span>↻</span>`
    mapComplete.hidden = connected.length !== 4
  }
  puzzleNodes.forEach((node) => node.addEventListener('click', () => {
    const index = Number(node.dataset.node)
    if (connected.length === 4) connected = []
    if (index === connected.length) connected.push(index)
    else connected = []
    refreshPuzzle()
  }))
  puzzleReset.addEventListener('click', () => { connected = []; refreshPuzzle() })

  // Let the visitor switch between the two named stars on the field map.
  const selectedObject = document.getElementById('selected-object')
  const selectedDescription = document.getElementById('selected-description')
  document.querySelectorAll('.map-star').forEach((star) => star.addEventListener('click', () => {
    document.querySelectorAll('.map-star').forEach((item) => item.classList.remove('selected'))
    star.classList.add('selected')
    if (star.dataset.object === 'sirius') {
      selectedObject.textContent = 'Sirius · α Canis Majoris'
      selectedDescription.textContent = 'The brightest star in the night sky, and Mirzam’s well-known neighbour.'
    } else {
      selectedObject.textContent = 'Mirzam · β Canis Majoris'
      selectedDescription.textContent = 'A blue-white bright giant, around 493 light-years away.'
    }
  }))

  // Expandable personal notes.
  const noteBodies = [
    'A compliment lands. A brief silence follows. Then, inevitably: “kuch vi.” Case closed — apparently.',
    'Sometimes it means nothing. Sometimes it means absolutely not nothing. The archive recommends asking gently, then listening.',
    'A single tiny message carrying an entire weather system of thought. Linguists remain puzzled.',
    'A useful response when the universe has declined to provide documentation. Very on brand for someone who investigates everything.',
    'Not every good memory needs a punchline. Sometimes it is just a shared quiet, a little closeness, and a day that seems to slow down for a while.',
  ]
  document.querySelectorAll('.note-file').forEach((file) => file.addEventListener('click', () => {
    const index = Number(file.dataset.note)
    const existing = file.querySelector('.file-body')
    document.querySelectorAll('.note-file').forEach((other) => {
      if (other !== file) {
        other.classList.remove('active')
        const body = other.querySelector('.file-body')
        if (body) body.remove()
        other.querySelector('.file-top span:last-child').textContent = '↗'
      }
    })
    if (existing) {
      existing.remove()
      file.classList.remove('active')
      file.querySelector('.file-top span:last-child').textContent = '↗'
    } else {
      file.classList.add('active')
      file.querySelector('.file-top span:last-child').textContent = '×'
      const body = document.createElement('p')
      body.className = 'file-body'
      body.textContent = noteBodies[index]
      file.insertBefore(body, file.querySelector('.file-bottom'))
    }
  }))

  const compliments = [
    "You're worth every headache.",
    'You make even ordinary conversations feel like a story I do not want to end.',
    'You do not have to choose between being someone’s chaos and someone’s calm. Somehow, you are both.',
    'You can be stubborn, dramatic, and still ridiculously easy to adore.',
    'Your curiosity could probably interrogate the universe into giving up its secrets.',
    'You notice little things. I hope you know that is a big thing.',
    'The world gets loud. Somehow, being around you makes it softer.',
    'You are not difficult to appreciate; you are just suspicious of compliments.',
    'Your “hmm” deserves its own soundtrack.',
    'Some people light up a room. You make the room feel easier to be in.',
    'You make time disappear, and then act like nothing happened.',
    'You deserve the same patience you give to everyone else.',
    'Keep your ambition big, your mischief alive, and your kindness intact.',
    'Even your “kuch vi” cannot make a good compliment any less true.',
  ]
  let complimentIndex = 0
  const complimentText = document.getElementById('compliment-text')
  const complimentCount = document.getElementById('compliment-count')
  document.getElementById('another-compliment').addEventListener('click', () => {
    complimentIndex = (complimentIndex + 1) % compliments.length
    complimentText.classList.add('text-changing')
    window.setTimeout(() => {
      complimentText.textContent = compliments[complimentIndex]
      complimentCount.textContent = `TRANSMISSION ${String(complimentIndex + 1).padStart(2, '0')} / ${String(compliments.length).padStart(2, '0')}`
      complimentText.classList.remove('text-changing')
    }, 190)
  })

  const wishes = [
    'May the things you are quietly working toward find their way to you.',
    'May your curiosity never run out of stars to chase.',
    'May life surprise you in the gentlest, happiest ways.',
    'May you always have people around whom you can be entirely yourself.',
    'May the next chapter be every bit as bright as you deserve.',
  ]
  let wishIndex = 0
  document.getElementById('wish-button').addEventListener('click', () => {
    const result = document.getElementById('wish-result')
    const wishText = document.getElementById('wish-text')
    result.hidden = false
    result.classList.remove('wish-show')
    wishText.textContent = wishes[wishIndex % wishes.length]
    wishIndex += 1
    requestAnimationFrame(() => result.classList.add('wish-show'))
  })

  // The closing note reveals one word at a time. No audio is used anywhere.
  const finalNote = 'Dumbo 🌻, listen. I do not know what forever looks like, and maybe that is okay. But I would like to keep finding you in a lot of my tomorrows — in the chaotic stories, the unnecessary debates, the conversations that forget the time, and those quiet moments when everything somehow feels softer. Whatever shape the days take, I hope there is room for many more of these. I can already hear you saying: kuch vi.'
  const finalWords = finalNote.split(' ')
  const wordNote = document.getElementById('word-note')
  const finalOpen = document.getElementById('final-open')
  const finalSignoff = document.getElementById('final-signoff')
  let finalTimer = null
  finalOpen.addEventListener('click', () => {
    finalOpen.hidden = true
    wordNote.classList.add('is-writing')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wordNote.textContent = finalNote
      wordNote.classList.remove('is-writing')
      finalSignoff.hidden = false
      finalSignoff.classList.add('signoff-visible')
      return
    }
    let count = 0
    function revealNext() {
      if (count >= finalWords.length) {
        wordNote.classList.remove('is-writing')
        finalSignoff.hidden = false
        finalSignoff.classList.add('signoff-visible')
        return
      }
      const span = document.createElement('span')
      span.className = 'word visible'
      span.textContent = `${finalWords[count]} `
      wordNote.appendChild(span)
      count += 1
      finalTimer = window.setTimeout(revealNext, 310)
    }
    revealNext()
  })

  // Tiny unlisted file.
  const secretOverlay = document.getElementById('secret-overlay')
  document.getElementById('footer-secret').addEventListener('click', () => {
    secretOverlay.hidden = false
    document.body.classList.add('modal-open')
  })
  function closeSecret() {
    secretOverlay.hidden = true
    document.body.classList.remove('modal-open')
  }
  document.getElementById('secret-close').addEventListener('click', closeSecret)
  secretOverlay.addEventListener('click', (event) => { if (event.target === secretOverlay) closeSecret() })
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !secretOverlay.hidden) closeSecret() })

  document.getElementById('copy-id').addEventListener('click', async (event) => {
    const copyButton = event.currentTarget
    try {
      await navigator.clipboard.writeText('MD-CMA-26-30324-7F2A9C')
      copyButton.textContent = '✓ COPIED'
      window.setTimeout(() => { copyButton.textContent = '▢ COPY ID' }, 1600)
    } catch {
      copyButton.textContent = 'ID: MD-CMA-26-30324-7F2A9C'
    }
  })

  window.addEventListener('beforeunload', () => {
    if (typeof cleanupPageStars === 'function') cleanupPageStars()
    if (typeof cleanupGateStars === 'function') cleanupGateStars()
    if (finalTimer) window.clearTimeout(finalTimer)
  })
})()
