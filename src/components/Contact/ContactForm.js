// src/components/Contact/ContactForm.js
'use client'
import { useState } from 'react'
import siteMetadata from "@/src/utils/siteMetaData";

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault() // stop native form POST
    setIsSubmitting(true)
    setSubmitStatus('Please wait...')

    const formData = new FormData(event.currentTarget)
    const data = Object.fromEntries(formData)
    data.access_key = 'b01fe3f3-e23b-4516-af8d-fd1cf759a6c0'
    data.subject    = 'New Contact Form Submission - BeyondIT Blog'
    data.from_name  = 'BeyondIT Contact Form'

    try {
      const response = await fetch('https://api.web3forms.com/submit/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        redirect: 'follow',
        body: JSON.stringify(data),
      })

      const json = await response.json()
      
      if (response.ok && json.success) {
        setSubmitStatus('✅ Form submitted successfully!')
      } else {
        console.error('Web3Forms error:', json)
        setSubmitStatus(json.message || '❌ Submission failed. Please try again.')
      }
    } catch (error) {
      console.error('Network error:', error)
      setSubmitStatus(`❌ Something went wrong. Email me directly at ${siteMetadata.email}`)
    } finally {
      event.currentTarget.reset()
      setIsSubmitting(false)
      setTimeout(() => setSubmitStatus(''), 3000)
    }
  }

  return (
    <div className="mt-6 w-full">
      <form id="form" onSubmit={handleSubmit} className="w-full space-y-4">
        <input type="hidden" name="botcheck" className="hidden" />

        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-2 text-dark dark:text-light">
            Hello! My name is
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            disabled={isSubmitting}
            className="w-full px-4 py-3 border-2 border-dark dark:border-light bg-transparent text-dark dark:text-light placeholder:text-dark/70 dark:placeholder:text-light/70 focus:outline-none focus:border-accent dark:focus:border-accentDark disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            placeholder="Your Name"
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2 text-dark dark:text-light">
            and I have a question or feedback about Beyond IT. You can email me at
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            disabled={isSubmitting}
            className="w-full px-4 py-3 border-2 border-dark dark:border-light bg-transparent text-dark dark:text-light placeholder:text-dark/70 dark:placeholder:text-light/70 focus:outline-none focus:border-accent dark:focus:border-accentDark disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            placeholder="your.email@example.com"
          />
        </div>

        {/* Message */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium mb-2 text-dark dark:text-light">
            Here are my thoughts:
          </label>
          <textarea
            id="message"
            name="message"
            rows="6"
            required
            disabled={isSubmitting}
            className="w-full px-4 py-3 border-2 border-dark dark:border-light bg-transparent text-dark dark:text-light placeholder:text-dark/70 dark:placeholder:text-light/70 focus:outline-none focus:border-accent dark:focus:border-accentDark disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 resize-none"
            placeholder="I'd like to share..."
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full px-6 py-3 bg-dark dark:bg-light text-light dark:text-dark border-2 border-dark dark:border-light hover:bg-light hover:text-dark dark:hover:bg-dark dark:hover:text-light disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-accent dark:focus:ring-accentDark"
        >
          {isSubmitting ? 'Sending Message...' : 'Send Message'}
        </button>

        {/* Status Message */}
        {submitStatus && (
          <div
            className={`w-full p-4 border-2 ${
              submitStatus.startsWith('✅')
                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                : 'border-red-500 bg-red-50 dark:bg-red-900/20'
            }`}
          >
            <p
              className={`text-sm font-medium ${
                submitStatus.startsWith('✅')
                  ? 'text-green-700 dark:text-green-300'
                  : 'text-red-700 dark:text-red-300'
              }`}
            >
              {submitStatus}
            </p>
          </div>
        )}
      </form>
    </div>
  )
}
