import { useRef } from 'react'
import { useInView, useAnimation } from 'framer-motion'
import { useEffect } from 'react'

export function useScrollReveal(options = {}) {
  const ref = useRef(null)
  const controls = useAnimation()
  const isInView = useInView(ref, {
    threshold: options.threshold ?? 0.2,
    once: options.once ?? true,
    margin: options.margin ?? '0px 0px -50px 0px',
  })

  useEffect(() => {
    if (isInView) {
      controls.start('visible')
    } else if (!options.once) {
      controls.start('hidden')
    }
  }, [isInView, controls, options.once])

  const variants = {
    hidden: {
      opacity: 0,
      y: options.y ?? 60,
      x: options.x ?? 0,
      scale: options.scale ?? 1,
    },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      transition: {
        duration: options.duration ?? 0.6,
        ease: options.ease ?? 'easeOut',
        delay: options.delay ?? 0,
        staggerChildren: options.staggerChildren,
      },
    },
  }

  return { ref, controls, variants, isInView }
}

export function useStaggerReveal(count = 1, options = {}) {
  const ref = useRef(null)
  const controls = useAnimation()
  const isInView = useInView(ref, {
    threshold: options.threshold ?? 0.1,
    once: options.once ?? true,
  })

  useEffect(() => {
    if (isInView) controls.start('visible')
  }, [isInView, controls])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: options.stagger ?? 0.1,
        delayChildren: options.delay ?? 0,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: options.y ?? 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: options.duration ?? 0.5, ease: 'easeOut' },
    },
  }

  return { ref, controls, containerVariants, itemVariants, isInView }
}
