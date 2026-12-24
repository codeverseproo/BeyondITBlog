import Image from "next/image";
import Link from "next/link";
import profileImg from "@/public/profile-img.png";

const Logo = () => {
  return (
    <Link href="/" className="flex items-center text-dark dark:text-light">
      <div className="w-12 md:w-14 h-12 md:h-14 rounded-full overflow-hidden border border-solid border-dark/20 dark:border-light/20 mr-2 md:mr-3 shrink-0">
        <Image
          src={profileImg}
          alt="BeyondIT logo"
          className="w-full h-full object-cover rounded-full"
          sizes="56px"
        />
      </div>
      <span className="font-bold dark:font-semibold text-lg md:text-xl">BeyondIT</span>
    </Link>
  );
};

export default Logo;
