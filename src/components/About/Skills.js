const SkillList = [
 "Intentional Tech Use", // Tech + Purpose
  "Sustainable Productivity", // Productivity + Purpose
  "Mindful Technology", // Tech + Purpose
  "Energy Management", // Productivity (as discussed in the blog)
  "Digital Well-being", // Tech + Purpose
  "Finding Purpose with Tech", // Tech + Purpose
  "Effective Workflow", // Productivity
  "Digital Minimalism", // Tech + Productivity + Purpose
  "Circadian Rhythms", // Productivity (from the blog)
  "Ultradian Cycles", // Productivity (from the blog)
  "Building Healthy Habits", // Productivity + Purpose
  "Tech for Focus", // Tech + Productivity
  "Web Development", // Development
  "Artificial Intelligence", // Development + Tech
  "Software Development", // Development + Tech
];

const Skills = () => {
  return (
    <section className="w-full flex flex-col p-5 xs:p-10 sm:p-12 md:p-16 lg:p-20 border-b border-solid border-border
     text-dark dark:text-light">

      <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight text-dark dark:text-light border-b border-border pb-4">
        We explore topics like…
      </h2>
      <ul className="flex flex-wrap mt-8 justify-center  xs:justify-start">
        {SkillList.map((item, index) => {
          return (
            <li
              key={index}
              className="font-semibold inline-block capitalize text-base xs:text-lg sm:text-xl  md:text-2xl py-2 xs:py-3 sm:py-4 lg:py-5 px-4 xs:px-6 sm:px-8 lg:px-12 border border-solid border-border rounded-md mr-3 mb-3 xs:mr-4 xs:mb-4  md:mr-6 md:mb-6 transition-all ease duration-200 cursor-pointer dark:font-normal" 
            >
              {item}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default Skills;
