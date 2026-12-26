(() => {
  const hero = document.querySelector('.v9-home .intro9')
  if (!hero || hero.querySelector('.orbit17')) return

  const scene = hero.querySelector('.world')
  const orbit = document.createElement('div')
  orbit.className = 'orbit17'
  orbit.setAttribute('aria-hidden', 'true')
  orbit.innerHTML = '<i></i><i></i>'
  const plane = document.createElement("div")
  plane.className = "plane17"
  plane.append(orbit)
  scene.append(plane)

  const buttons = [...hero.querySelectorAll('button[data-scene]')]
  for (const [i, button] of buttons.entries()) {
    button.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const count = buttons.length
      const target = buttons[{
        ArrowLeft: (i + count - 1) % count,
        ArrowRight: (i + 1) % count,
        Home: 0,
        End: count - 1
      }[event.key]]
      if (!target) return
      event.preventDefault()
      target.focus({preventScroll: true})
      target.click()
    })
  }
})()
