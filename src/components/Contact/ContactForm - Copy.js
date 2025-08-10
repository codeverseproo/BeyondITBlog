"use client";
import React from "react";
import { useForm } from "react-hook-form";

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const onSubmit = (data) => console.log(data);
  console.log(errors);

  return (
 <form
      // If using react-hook-form, uncomment onSubmit
      // onSubmit={handleSubmit(onSubmit)}
      className="mt-12 text-base xs:text-lg sm:text-xl font-medium leading-relaxed text-dark dark:text-light font-in" // Adjusted text color for theme
    >
      <p> {/* Wrapped text and inputs in a paragraph for better flow */}
        Hello! My name is{" "}
        <input
          type="text"
          placeholder="your name"
          // If using react-hook-form, uncomment register
          // {...register("name", { required: true, maxLength: 80 })}
          className="outline-none border-0 p-0 mx-2 focus:ring-0 placeholder:text-center placeholder:text-lg border-b border-gray-500 dark:border-gray-400
          focus:border-accent dark:focus:border-accentDark bg-transparent text-dark dark:text-light" // Adjusted border/text colors for theme
        />
        and I have a question or feedback about Beyond IT. You can email me at
        <input
          type="email"
          placeholder="your@email"
          // If using react-hook-form, uncomment register
          // {...register("email", { required: true })} // Email is likely required for response
          className="outline-none border-0 p-0 mx-2 focus:ring-0 placeholder:text-center placeholder:text-lg border-b border-gray-500 dark:border-gray-400
          focus:border-accent dark:focus:border-accentDark bg-transparent text-dark dark:text-light" // Adjusted border/text colors for theme
        />
        <br /> {/* Keep line break for readability */}
        Here are my thoughts: {/* Changed text to reflect feedback/questions */}
      </p>
      <textarea
        // If using react-hook-form, uncomment register
        // {...register("feedback", { required: true })} // Feedback/question is likely required
        placeholder="I'd like to share..." // Changed placeholder
        rows={3}
        className="w-full outline-none border-0 p-0 mx-0 focus:ring-0 placeholder:text-lg border-b border-gray-500 dark:border-gray-400
        focus:border-accent dark:focus:border-accentDark bg-transparent text-dark dark:text-light mt-4" // Adjusted styling and added margin top
      />
       {/* Optional: Add a checkbox for topic suggestions if relevant */}
       {/* <p className="mt-4 text-sm">
         <input type="checkbox" {...register("topicSuggestion")} className="mr-2" />
         I have a topic suggestion!
       </p>
       <input
         type="text"
         placeholder="Suggest a topic..."
         {...register("suggestedTopic")}
         className="w-full outline-none border-0 p-0 mx-0 focus:ring-0 placeholder:text-lg border-b border-gray-500 dark:border-gray-400
         focus:border-accent dark:focus:border-accentDark bg-transparent text-dark dark:text-light mt-2"
       /> */}


      <input
        type="submit"
        value="Send Message" // Changed button text
        className="mt-8 font-medium inline-block capitalize text-lg sm:text-xl py-2 sm:py-3 px-6 sm:px-8 border-2 border-solid border-dark dark:border-light rounded cursor-pointer bg-transparent hover:bg-dark dark:hover:bg-light hover:text-light dark:hover:text-dark transition-colors" // Adjusted button styling for theme
      />
    </form>
  );
}
