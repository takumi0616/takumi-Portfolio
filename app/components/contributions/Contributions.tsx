import React, { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const Contributions: React.FC = () => {
  // 前の配信元（github-contributions-api.deno.dev）は名前が引けなくなり、いつも「表示できません」になっていた
  // （2026-12-02 に確かめた）。同じ青灰色で描ける ghchart.rshah.org（無料）に替えた。
  const [imageUrl, setImageUrl] = useState(
    'https://ghchart.rshah.org/607d8b/takumi0616',
  )
  const [isFallbackImage, setIsFallbackImage] = useState(false)
  const scopeRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    // プリロードして読み込み可否を判定。アンマウント時はハンドラを解放し、
    // 読み込み完了後の不要な state 更新（警告の原因）を防ぐ。
    const img = new Image()
    img.onload = () => {
      setIsFallbackImage(false)
    }
    img.onerror = () => {
      setImageUrl('/github.svg')
      setIsFallbackImage(true)
    }
    img.src = imageUrl

    const root = scopeRef.current
    const ctx = root
      ? gsap.context(() => {
          const items = gsap.utils.toArray<Element>(
            root.querySelectorAll('.contributions'),
          )
          items.forEach((image) => {
            gsap.fromTo(
              image,
              { autoAlpha: 0, y: 50 },
              {
                duration: 1,
                autoAlpha: 1,
                y: 0,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: image,
                  start: 'top bottom',
                  toggleActions: 'play none none none',
                  invalidateOnRefresh: true,
                },
              },
            )
          })
        }, root)
      : null

    return () => {
      img.onload = null
      img.onerror = null
      ctx?.revert()
    }
  }, [])

  return (
    <div className="mb-60 text-center" ref={scopeRef}>
      <h2 className="mb-20 text-center text-4xl">Contributions</h2>
      <div className="contributions ">
        <img
          src={imageUrl}
          alt="GitHub Contributions"
          className={`inline-block ${
            isFallbackImage ? 'size-8' : 'w-full max-w-4xl'
          }`}
          loading="lazy"
          width="663"
          height="104"
        />
        {isFallbackImage && (
          <p className="mt-4 text-sm text-black">
            現在、APIリクエスト制限により表示できません。
          </p>
        )}
      </div>
    </div>
  )
}

export default Contributions
