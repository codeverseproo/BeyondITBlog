import ContactForm from "@/src/components/Contact/ContactForm";
import LottieWrapper from "@/src/components/Contact/LottieWrapper";
import siteMetadata from "@/src/utils/siteMetaData";

export const metadata = {
  title: "Contact Me",
  description: `Get in touch via form, email, or mail at ${siteMetadata.email} / ${siteMetadata.address}`,
  alternates: {
    canonical: "/contactus",
  },
};

export default function Contact() {
  return (
    <section
      className="w-full min-h-screen flex flex-col lg:flex-row items-center justify-center 
      bg-light dark:bg-dark text-dark dark:text-light 
      py-16 px-6 lg:px-20 space-y-12 lg:space-y-0 lg:space-x-12 transition-colors duration-300"
    >
      {/* Illustration */}
      <div className="w-full lg:w-1/2 flex items-center justify-center">
        <LottieWrapper className="w-80 h-80" />
      </div>

      {/* Contact Details & Form */}
      <div className="w-full lg:w-1/2 flex flex-col space-y-8">
        <h1 className="text-4xl font-extrabold">Let’s Connect!</h1>
        <p className="text-lg max-w-prose">
          Whether you have a question, feedback, or just want to say hello,
          choose any option below and I’ll get back to you as soon as possible.
        </p>

        {/* Quick Contact Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

          {/* Email */}
          <a
            href={`mailto:${siteMetadata.email}`}
            className="flex items-center space-x-3 p-4 
              bg-lightSecondary dark:bg-darkSecondary rounded-lg 
              hover:opacity-90 transition-colors duration-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-cobalt-text dark:text-cobalt-text transition-colors"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8m-18 8h18a2 2 0 002-2V8a2 2 0 00-2-2H3a2 2 0 00-2 2v6a2 2 0 002 2z" />
            </svg>
            <span className="font-medium">Email</span>
          </a>

          {/* Contact Form */}
          <a
            href="https://beyondit.blog/contactus"
            className="flex items-center space-x-3 p-4 
              bg-lightSecondary dark:bg-darkSecondary rounded-lg 
              hover:opacity-90 transition-colors duration-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-green-600 dark:text-green-400 transition-colors"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M2.003 5.884l8 4.8a1 1 0 001 0l8-4.8A1 1 0 0018 4H2a1 1 0 00.003 1.884z" />
              <path d="M18 8.118l-8 4.8-8-4.8V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
            <span className="font-medium">Contact Form</span>
          </a>

          {/* Address */}
          <div className="flex items-center space-x-3 p-4 
            bg-lightSecondary dark:bg-darkSecondary rounded-lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-gray-600 dark:text-gray-300 transition-colors"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10 2a6 6 0 00-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 00-6-6zM8 8a2 2 0 114 0 2 2 0 01-4 0z" />
            </svg>
            <div>
              <p className="font-medium">Address</p>
              <address className="not-italic text-sm opacity-80">
                1 Hitesh Solanki<br />
                Galwadiya WAS, Chandisar<br />
                Palanpur, Gujarat, India 385510
              </address>
            </div>
          </div>

          {/* Website */}
          <a
            href="https://beyondit.blog"
            className="flex items-center space-x-3 p-4 
              bg-lightSecondary dark:bg-darkSecondary rounded-lg 
              hover:opacity-90 transition-colors duration-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6 text-purple-600 dark:text-purple-400 transition-colors"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path d="M12 4v16m8-8H4" />
            </svg>
            <span className="font-medium">Website</span>
          </a>
        </div>

        {/* Contact Form */}
        <div className="pt-6 border-t border-dark/10 dark:border-light/10">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
