import Image from 'next/image'
import React from 'react'
import profileCharacter from "../../../public/character.png"

const AboutCoverSection = () => {
  return (
    <section className='w-full md:h-[75vh] border-b border-border flex flex-col md:flex-row items-center justify-center text-dark dark:text-light'>
      <div className='w-full md:w-1/2 h-full md:border-r border-border flex justify-center'>
        <Image src={profileCharacter} alt="Illustration of HiteshSingh Solanki, author of BeyondIT"
          className='w-4/5  xs:w-3/4 md:w-full h-full object-contain object-center'
          priority
          sizes="(max-width: 768px) 100vw,(max-width: 1180px) 50vw, 50vw"
        />
      </div>

      <div className='w-full md:w-1/2 flex flex-col text-left items-start justify-center px-5 xs:p-10 pb-10 lg:px-16'>
        <h1 className='font-mr font-semibold text-[clamp(36px,5vw,56px)] leading-[1.08] tracking-[-0.015em] text-center lg:text-left'>
          Our Journey Beyond IT
        </h1>
        <p className='mt-5 text-lg leading-relaxed text-dark/70 dark:text-light/70'>
          BeyondIT exists because senior engineers need signal, not noise. We write long, evidence-led essays on AI agents, systems architecture, and web performance — with working code, a named framework, and a toolkit you can run the same day.
        </p>
      </div>
    </section>
  )
}

export default AboutCoverSection
