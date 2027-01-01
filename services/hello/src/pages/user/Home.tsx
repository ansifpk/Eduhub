import { Button } from "../../components/ui/button";
import Footer from "../../components/user/Footer";
import Header from "../../components/user/Header";
import { useNavigate } from "react-router-dom";
import Forstudents from "../../assets/home-page/studnet.jpg";
import Forteachers from "../../assets/home-page/teacher-home.jpg";
import StarBorder from "../../components/StarBorder";
import { ArrowRightCircleIcon } from "lucide-react";
import { motion } from "motion/react";
import RevealScale from "@/components/motions/RevealScale";
import RevealUp from "@/components/motions/RevealUp";
import FaqPage from "@/components/user/FaqPage";
import StaggerGroup, { staggerContainer, staggerItem } from "@/components/motions/StaggerGroup";
import RevealLeft from "@/components/motions/RevealLeft";
import RevealRight from "@/components/motions/RevealRight";
import testimonials from "@/lib/utils";





const Home = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col">
      <Header />
      <div
        style={{ backgroundImage: `url(${Forteachers})` }}
        className="relative flex min-h-screen items-center justify-center bg-cover bg-center bg-no-repeat text-center"
      >
        <div aria-hidden="true" className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 flex flex-col items-center justify-center-safe space-y-5 px-4">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-3xl text-balance text-4xl font-bold text-white drop-shadow-lg sm:text-5xl"
          >
            Learn Without Limits with EduHub
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="max-w-2xl text-balance text-white/85"
          >
            Access expert-led courses in tech, business, design, languages, and more. Learn at your own pace, on any device, and build skills that move your career forward
          </motion.p>
          <RevealUp delay={.2}>

            <StarBorder as="button" thickness={3} color="red" speed="2s">
              <Button
                type="button"
                onClick={() => navigate("/user/courses")}
                className={"text-white w-50 cursor-pointer text-center"}
              >
                Explore Courses{" "}
                <ArrowRightCircleIcon className="animate-pulse " />
              </Button>
            </StarBorder>
          </RevealUp>
        </div>
      </div>

      {/* Trust bar */}

      <RevealUp>
        <div className="mx-5 my-10 grid grid-cols-2 items-start gap-6 rounded-2xl border bg-card p-8 text-center shadow-sm sm:gap-8 md:grid-cols-4">
          <div>
            <span className="text-4xl font-bold text-teal-600 dark:text-teal-400 sm:text-5xl">10,000+</span>
            <p className="mt-1 text-sm text-muted-foreground">Learners</p>
          </div>
          <div>
            <span className="text-4xl font-bold text-teal-600 dark:text-teal-400 sm:text-5xl">200+</span>
            <p className="mt-1 text-sm text-muted-foreground">Courses</p>
          </div>
          <div>
            <span className="text-4xl font-bold text-teal-600 dark:text-teal-400 sm:text-5xl">50+</span>
            <p className="mt-1 text-sm text-muted-foreground">Expert Instructors</p>
          </div>
          <div>
            <span className="text-4xl font-bold text-teal-600 dark:text-teal-400 sm:text-5xl">4.8/5</span>
            <p className="mt-1 text-sm text-muted-foreground">Average Rating</p>
          </div>
        </div>
      </RevealUp>





      <div className="mx-5 my-10">
        <RevealUp>
          <h2 className="mb-6 px-5 text-3xl font-bold text-teal-700 dark:text-teal-400">How it works</h2>
        </RevealUp>
        <StaggerGroup />
      </div>

      <div className="mx-5">
        <RevealUp>
          <h2 className="mb-10 mt-14 px-5 text-center text-3xl font-bold text-teal-700 dark:text-teal-400 md:text-4xl">
            Why choose EduHub
          </h2>
        </RevealUp>

        {/* first paragraph */}

        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <RevealLeft>
            <div className="flex h-[220px] items-center overflow-hidden rounded-xl border border-[#262b34] bg-[#161a21] p-4 text-white shadow-sm [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-[360px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180" width="360" height="180" role="img" aria-labelledby="t d">
                <title id="t">Teacher pointing at a whiteboard chart</title>
                <desc id="d">A flat illustration of a smiling teacher with glasses, holding a book and pointing at a bar chart on a whiteboard.</desc>

                <circle cx="285" cy="98" r="72" fill="#252E3D" />
                <circle cx="250" cy="14" r="2.5" fill="#FBBF24" />
                <circle cx="346" cy="104" r="2.5" fill="#A5B4FC" />
                <path d="M338 26 h8 M342 22 v8" stroke="#818CF8" stroke-width="1.8" stroke-linecap="round" />

                <rect x="14" y="20" width="216" height="124" rx="8" fill="#2B3545" stroke="#3D4A5F" stroke-width="3" />
                <rect x="28" y="32" width="70" height="8" rx="4" fill="#6366F1" />
                <circle cx="34" cy="58" r="3.5" fill="#F59E0B" />
                <rect x="44" y="55" width="78" height="6" rx="3" fill="#5B6B85" />
                <circle cx="34" cy="76" r="3.5" fill="#F59E0B" />
                <rect x="44" y="73" width="64" height="6" rx="3" fill="#5B6B85" />
                <circle cx="34" cy="94" r="3.5" fill="#F59E0B" />
                <rect x="44" y="91" width="72" height="6" rx="3" fill="#5B6B85" />
                <circle cx="34" cy="112" r="3.5" fill="#F59E0B" />
                <rect x="44" y="109" width="54" height="6" rx="3" fill="#5B6B85" />
                <rect x="28" y="126" width="70" height="5" rx="2.5" fill="#FDE68A" />
                <path d="M172 46 V124 H228" stroke="#64748B" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
                <rect x="180" y="98" width="11" height="26" rx="1.5" fill="#A5B4FC" />
                <rect x="196" y="76" width="11" height="48" rx="1.5" fill="#818CF8" />
                <rect x="212" y="42" width="11" height="82" rx="1.5" fill="#6366F1" />

                <rect x="30" y="144" width="184" height="5" rx="2.5" fill="#64748B" />
                <rect x="44" y="139" width="18" height="5" rx="2" fill="#EF4444" />
                <rect x="68" y="138" width="14" height="6" rx="1.5" fill="#94A3B8" />

                <line x1="8" y1="168" x2="352" y2="168" stroke="#3D4A5F" stroke-width="2" stroke-linecap="round" />

                <g transform="translate(80 -32) scale(0.46)">
                  <ellipse cx="440" cy="434" rx="72" ry="9" fill="#151B24" />
                  <rect x="414" y="330" width="24" height="98" rx="8" fill="#475569" />
                  <rect x="442" y="330" width="24" height="98" rx="8" fill="#3E4C63" />
                  <ellipse cx="418" cy="430" rx="20" ry="8" fill="#64748B" />
                  <ellipse cx="456" cy="430" rx="20" ry="8" fill="#64748B" />

                  <rect x="432" y="190" width="16" height="30" rx="6" fill="#B07445" />
                  <rect x="396" y="212" width="88" height="132" rx="28" fill="#6366F1" />
                  <path d="M426 214 L440 248 L454 214 Z" fill="#FFFFFF" />
                  <path d="M426 214 L438 264 M454 214 L442 264" stroke="#4338CA" stroke-width="3" stroke-linecap="round" fill="none" />

                  <line x1="408" y1="238" x2="364" y2="208" stroke="#6366F1" stroke-width="22" stroke-linecap="round" />
                  <circle cx="354" cy="203" r="12" fill="#C68B59" />
                  <line x1="352" y1="200" x2="302" y2="150" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" />

                  <line x1="478" y1="238" x2="490" y2="312" stroke="#6366F1" stroke-width="22" stroke-linecap="round" />
                  <rect x="488" y="300" width="30" height="40" rx="3" fill="#F59E0B" />
                  <rect x="492" y="300" width="4" height="40" fill="#D97706" />
                  <circle cx="490" cy="320" r="11" fill="#C68B59" />

                  <circle cx="407" cy="166" r="6" fill="#B87A48" />
                  <circle cx="473" cy="166" r="6" fill="#B87A48" />
                  <circle cx="440" cy="162" r="33" fill="#C68B59" />
                  <path d="M406 158 C404 128 424 122 442 122 C462 122 478 132 474 158 C466 144 452 140 440 140 C426 140 414 146 406 158 Z" fill="#6B4226" />
                  <circle cx="428" cy="164" r="9" fill="none" stroke="#1F2937" stroke-width="3" />
                  <circle cx="452" cy="164" r="9" fill="none" stroke="#1F2937" stroke-width="3" />
                  <line x1="437" y1="164" x2="443" y2="164" stroke="#1F2937" stroke-width="3" />
                  <circle cx="428" cy="164" r="2.5" fill="#1F2937" />
                  <circle cx="452" cy="164" r="2.5" fill="#1F2937" />
                  <path d="M430 181 Q440 190 450 181" stroke="#7C2D12" stroke-width="3" fill="none" stroke-linecap="round" />
                </g>
              </svg>
            </div>
          </RevealLeft>
          <RevealRight delay={0.1}>
            <h2 className="mb-2 text-xl font-bold">Learn From Experts</h2>
            <p className="text-muted-foreground">Courses are created by industry professionals with real-world experience, not just theory.</p>
          </RevealRight>
        </div>

        {/* second paragraph */}

        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <RevealLeft>
            <h2 className="mb-2 text-xl font-bold">Flexible Learning</h2>
            <p className="text-muted-foreground">Study anytime, anywhere. Pause, rewind, and revisit lessons whenever you need.</p>
          </RevealLeft>
          <RevealRight delay={0.1}>
            <div className="flex h-[220px] items-center overflow-hidden rounded-xl border border-[#262b34] bg-[#161a21] p-4 text-white shadow-sm [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-[360px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180" width="360" height="180" role="img" aria-labelledby="t d" >
                <title id="t">Flexible learning illustration</title>
                <desc id="d">A video lesson player with rewind, pause and forward controls, surrounded by a clock, a sun and moon, a location pin and a phone.</desc>
                <defs>
                  <mask id="moon">
                    <rect width="360" height="180" fill="#fff" />
                    <circle cx="40" cy="88" r="11" fill="#000" />
                  </mask>
                </defs>

                <circle cx="330" cy="82" r="2.5" fill="#A5B4FC" />
                <circle cx="60" cy="16" r="2" fill="#A5B4FC" />

                <rect x="70" y="14" width="220" height="152" rx="10" fill="#2B3545" stroke="#3D4A5F" stroke-width="2" />
                <rect x="70" y="14" width="220" height="20" rx="10" fill="#4F46E5" />
                <rect x="70" y="24" width="220" height="10" fill="#4F46E5" />
                <circle cx="84" cy="24" r="3" fill="#FDE68A" />
                <circle cx="96" cy="24" r="3" fill="#A5B4FC" />
                <circle cx="108" cy="24" r="3" fill="#E0E7FF" />

                <rect x="80" y="42" width="200" height="80" rx="6" fill="#364256" />
                <circle cx="94" cy="62" r="3" fill="#F59E0B" />
                <rect x="104" y="59" width="64" height="6" rx="3" fill="#5B6B85" />
                <circle cx="94" cy="80" r="3" fill="#F59E0B" />
                <rect x="104" y="77" width="52" height="6" rx="3" fill="#5B6B85" />
                <circle cx="94" cy="98" r="3" fill="#F59E0B" />
                <rect x="104" y="95" width="58" height="6" rx="3" fill="#5B6B85" />
                <path d="M232 122 Q232 92 250 92 Q268 92 268 122 Z" fill="#6366F1" />
                <circle cx="250" cy="76" r="13" fill="#C68B59" />
                <path d="M237 74 C236 62 244 58 251 58 C258 58 264 63 263 74 C259 68 254 67 250 67 C245 67 240 69 237 74 Z" fill="#111827" />
                <circle cx="245" cy="78" r="1.3" fill="#111827" />
                <circle cx="255" cy="78" r="1.3" fill="#111827" />
                <path d="M245 83 Q250 87 255 83" stroke="#7C2D12" stroke-width="1.6" fill="none" stroke-linecap="round" />

                <rect x="80" y="132" width="200" height="5" rx="2.5" fill="#47546B" />
                <rect x="80" y="132" width="110" height="5" rx="2.5" fill="#818CF8" />
                <circle cx="190" cy="134.5" r="5.5" fill="#FFFFFF" />

                <path d="M162 145 L154 152 L162 159 Z M154 145 L146 152 L154 159 Z" fill="#A5B4FC" />
                <circle cx="180" cy="152" r="11" fill="#F59E0B" />
                <rect x="176" y="146" width="3.5" height="12" rx="1" fill="#1E2530" />
                <rect x="181.5" y="146" width="3.5" height="12" rx="1" fill="#1E2530" />
                <path d="M198 145 L206 152 L198 159 Z M206 145 L214 152 L206 159 Z" fill="#A5B4FC" />

                <circle cx="300" cy="34" r="22" fill="#2B3545" stroke="#6366F1" stroke-width="3" />
                <line x1="300" y1="34" x2="300" y2="20" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" />
                <line x1="300" y1="34" x2="310" y2="40" stroke="#F59E0B" stroke-width="2.5" stroke-linecap="round" />
                <circle cx="300" cy="34" r="2.5" fill="#FFFFFF" />

                <circle cx="34" cy="40" r="8" fill="#F59E0B" />
                <path d="M34 28 v-4 M34 52 v4 M22 40 h-4 M46 40 h4 M25.5 31.5 l-2.8 -2.8 M42.5 48.5 l2.8 2.8 M42.5 31.5 l2.8 -2.8 M25.5 48.5 l-2.8 2.8" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round" />

                <circle cx="34" cy="92" r="13" fill="#FDE68A" mask="url(#moon)" />
                <circle cx="52" cy="76" r="1.5" fill="#FDE68A" />
                <circle cx="18" cy="104" r="1.5" fill="#FDE68A" />

                <ellipse cx="324" cy="154" rx="10" ry="2.5" fill="#151B24" />
                <path d="M324 108 C315 108 309 115 309 123 C309 133 324 150 324 150 C324 150 339 133 339 123 C339 115 333 108 324 108 Z" fill="#EF4444" />
                <circle cx="324" cy="123" r="5.5" fill="#FFFFFF" />

                <rect x="16" y="112" width="36" height="60" rx="6" fill="#0F172A" stroke="#47546B" stroke-width="1.5" />
                <rect x="20" y="120" width="28" height="44" rx="3" fill="#364256" />
                <circle cx="34" cy="142" r="8" fill="#6366F1" />
                <path d="M31.5 138 L31.5 146 L38 142 Z" fill="#FFFFFF" />
              </svg>
            </div>
          </RevealRight>
        </div>

        {/* third paragraph */}

        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <RevealLeft>
            <div className="flex h-[220px] items-center overflow-hidden rounded-xl border border-[#262b34] bg-[#161a21] p-4 text-white shadow-sm [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-[360px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180" width="360" height="180" role="img" aria-labelledby="t d" >
                <title id="t">Earn certificates illustration</title>
                <desc id="d">A course certificate with a gold seal and ribbon, a graduation cap, and an arrow pointing to a profile card with a new certificate added.</desc>

                <circle cx="165" cy="92" r="76" fill="#252E3D" />
                <circle cx="20" cy="150" r="2.5" fill="#A5B4FC" />
                <circle cx="352" cy="164" r="2.5" fill="#FBBF24" />
                <circle cx="262" cy="18" r="2" fill="#A5B4FC" />
                <path d="M18 100 h8 M22 96 v8" stroke="#818CF8" stroke-width="1.8" stroke-linecap="round" />

                <rect x="70" y="28" width="190" height="124" rx="8" fill="#F1F5F9" />
                <rect x="78" y="36" width="174" height="108" rx="4" fill="none" stroke="#A5B4FC" stroke-width="1.5" />
                <rect x="110" y="50" width="110" height="9" rx="4.5" fill="#4F46E5" />
                <rect x="126" y="66" width="78" height="5" rx="2.5" fill="#CBD5E1" />
                <rect x="120" y="84" width="90" height="7" rx="3.5" fill="#94A3B8" />
                <line x1="112" y1="98" x2="218" y2="98" stroke="#CBD5E1" stroke-width="1.5" />
                <rect x="118" y="106" width="94" height="4" rx="2" fill="#CBD5E1" />
                <rect x="128" y="115" width="74" height="4" rx="2" fill="#CBD5E1" />
                <path d="M94 133 q6 -10 10 0 t10 0 t10 -4 t8 3" stroke="#6366F1" stroke-width="1.8" fill="none" stroke-linecap="round" />
                <line x1="92" y1="138" x2="142" y2="138" stroke="#CBD5E1" stroke-width="1.5" />

                <path d="M212 140 L206 166 L216 160 L220 142 Z" fill="#EF4444" />
                <path d="M224 140 L232 166 L222 160 L218 142 Z" fill="#DC2626" />
                <circle cx="222" cy="128" r="17" fill="#F59E0B" />
                <circle cx="222" cy="128" r="12" fill="none" stroke="#FDE68A" stroke-width="1.5" />
                <path d="M215 128 l5 5 l9 -10" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />

                <path d="M46 44 V56 Q62 64 78 56 V44 L62 50 Z" fill="#4F46E5" />
                <path d="M62 26 L92 38 L62 50 L32 38 Z" fill="#6366F1" />
                <line x1="90" y1="38" x2="90" y2="56" stroke="#F59E0B" stroke-width="2" stroke-linecap="round" />
                <circle cx="90" cy="58" r="3" fill="#F59E0B" />

                <path d="M263 98 H274 M270 94 L274 98 L270 102" stroke="#A5B4FC" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />

                <rect x="278" y="44" width="68" height="92" rx="8" fill="#2B3545" stroke="#3D4A5F" stroke-width="2" />
                <path d="M299 82 Q299 72 312 72 Q325 72 325 82 Z" fill="#6366F1" />
                <circle cx="312" cy="62" r="8" fill="#C68B59" />
                <path d="M304 61 C304 54 309 53 312 53 C316 53 320 55 320 61 C318 58 315 57 312 57 C309 57 306 58 304 61 Z" fill="#6B4226" />
                <rect x="292" y="90" width="40" height="5" rx="2.5" fill="#5B6B85" />
                <rect x="298" y="100" width="28" height="4" rx="2" fill="#47546B" />
                <rect x="288" y="112" width="48" height="16" rx="8" fill="#10B981" />
                <path d="M294 120 l3 3 l5 -6" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
                <rect x="306" y="118" width="24" height="4" rx="2" fill="#D1FAE5" />

                <circle cx="346" cy="44" r="9" fill="#10B981" stroke="#1E2530" stroke-width="2" />
                <path d="M346 40 v8 M342 44 h8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" />
              </svg>
            </div>
          </RevealLeft>
          <RevealRight delay={0.1}>
            <h2 className="mb-2 text-xl font-bold">Earn Certificates</h2>
            <p className="text-muted-foreground">Complete a course and get a certificate you can add to your resume or LinkedIn profile.</p>
          </RevealRight>
        </div>

        {/* fourth paragraph */}

        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <RevealLeft>
            <h2 className="mb-2 text-xl font-bold">Hands-On Projects</h2>
            <p className="text-muted-foreground">Apply what you learn with practical assignments, quizzes, and real projects.</p>
          </RevealLeft>
          <RevealRight delay={0.1}>
            <div className="flex h-[220px] items-center overflow-hidden rounded-xl border border-[#262b34] bg-[#161a21] p-4 text-white shadow-sm [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-[360px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180" width="360" height="180" role="img" aria-labelledby="t d" >
                <title id="t">Hands-on projects illustration</title>
                <desc id="d">A code editor with a run button, a quiz checklist with completed items, and a project card with a progress ring and bar chart, showing practical assignments, quizzes and real projects.</desc>

                <circle cx="196" cy="10" r="2.5" fill="#A5B4FC" />
                <circle cx="8" cy="168" r="2.5" fill="#FBBF24" />
                <circle cx="352" cy="170" r="2" fill="#A5B4FC" />
                <path d="M8 40 h8 M12 36 v8" stroke="#818CF8" stroke-width="1.8" stroke-linecap="round" />

                <rect x="14" y="22" width="170" height="128" rx="10" fill="#2B3545" stroke="#3D4A5F" stroke-width="2" />
                <rect x="14" y="22" width="170" height="20" rx="10" fill="#364256" />
                <rect x="14" y="32" width="170" height="10" fill="#364256" />
                <circle cx="28" cy="32" r="3" fill="#EF4444" />
                <circle cx="40" cy="32" r="3" fill="#F59E0B" />
                <circle cx="52" cy="32" r="3" fill="#10B981" />
                <circle cx="168" cy="32" r="7" fill="#10B981" />
                <path d="M166 29 L166 35 L171 32 Z" fill="#FFFFFF" />

                <rect x="28" y="49" width="28" height="6" rx="3" fill="#818CF8" />
                <rect x="60" y="49" width="46" height="6" rx="3" fill="#5B6B85" />
                <rect x="40" y="63" width="36" height="6" rx="3" fill="#34D399" />
                <rect x="80" y="63" width="30" height="6" rx="3" fill="#F59E0B" />
                <rect x="40" y="77" width="52" height="6" rx="3" fill="#5B6B85" />
                <rect x="96" y="77" width="22" height="6" rx="3" fill="#818CF8" />
                <rect x="40" y="91" width="24" height="6" rx="3" fill="#F59E0B" />
                <rect x="68" y="91" width="44" height="6" rx="3" fill="#34D399" />
                <rect x="28" y="105" width="20" height="6" rx="3" fill="#818CF8" />
                <rect x="28" y="119" width="46" height="6" rx="3" fill="#5B6B85" />
                <rect x="78" y="116" width="2.5" height="12" rx="1" fill="#FFFFFF" />

                <path d="M187 53 H197 M193 49 L197 53 L193 57" stroke="#A5B4FC" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M187 123 H197 M193 119 L197 123 L193 127" stroke="#A5B4FC" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />

                <rect x="202" y="22" width="144" height="62" rx="10" fill="#2B3545" stroke="#3D4A5F" stroke-width="2" />
                <rect x="214" y="32.5" width="11" height="11" rx="3" fill="#10B981" />
                <path d="M216.5 38 l2.5 2.5 l4 -5" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
                <rect x="232" y="35.5" width="84" height="5" rx="2.5" fill="#94A3B8" />
                <rect x="214" y="49.5" width="11" height="11" rx="3" fill="#10B981" />
                <path d="M216.5 55 l2.5 2.5 l4 -5" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
                <rect x="232" y="52.5" width="66" height="5" rx="2.5" fill="#94A3B8" />
                <rect x="214.5" y="67" width="10" height="10" rx="3" fill="none" stroke="#64748B" stroke-width="1.5" />
                <rect x="232" y="69.5" width="76" height="5" rx="2.5" fill="#47546B" />

                <circle cx="346" cy="22" r="10" fill="#F59E0B" stroke="#1E2530" stroke-width="2" />
                <path d="M346 16.5 L347.6 20.2 L351.6 20.5 L348.5 23 L349.5 27 L346 24.9 L342.5 27 L343.5 23 L340.4 20.5 L344.4 20.2 Z" fill="#FFFFFF" />

                <rect x="202" y="96" width="144" height="54" rx="10" fill="#2B3545" stroke="#3D4A5F" stroke-width="2" />
                <rect x="218" y="126" width="10" height="14" rx="1.5" fill="#A5B4FC" />
                <rect x="234" y="116" width="10" height="24" rx="1.5" fill="#818CF8" />
                <rect x="250" y="106" width="10" height="34" rx="1.5" fill="#6366F1" />
                <line x1="214" y1="141" x2="266" y2="141" stroke="#64748B" stroke-width="1.5" stroke-linecap="round" />
                <circle cx="310" cy="123" r="16" fill="none" stroke="#47546B" stroke-width="5" />
                <circle cx="310" cy="123" r="16" fill="none" stroke="#F59E0B" stroke-width="5" stroke-linecap="round" stroke-dasharray="76 25" transform="rotate(-90 310 123)" />
                <path d="M303 123 l4 4 l8 -9" stroke="#FFFFFF" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </div>
          </RevealRight>
        </div>

        {/* fifth paragraph */}

        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <RevealLeft>
            <div className="flex h-[220px] items-center overflow-hidden rounded-xl border border-[#262b34] bg-[#161a21] p-4 text-white shadow-sm [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-[360px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180" width="360" height="180" role="img" aria-labelledby="t d">
                <title id="t">Learn on any device illustration</title>
                <desc id="d">A laptop, a tablet and a phone all showing the same video lesson at the same progress point, connected by a sync icon, showing that learning continues across devices.</desc>

                <circle cx="12" cy="14" r="2.5" fill="#A5B4FC" />
                <circle cx="350" cy="16" r="2.5" fill="#FBBF24" />
                <circle cx="14" cy="164" r="2" fill="#A5B4FC" />
                <path d="M338 160 h8 M342 156 v8" stroke="#818CF8" stroke-width="1.8" stroke-linecap="round" />

                <path d="M237 34 Q205 8 172 30" stroke="#6366F1" stroke-width="1.5" fill="none" stroke-dasharray="3 3" stroke-linecap="round" />
                <path d="M263 34 Q300 10 324 48" stroke="#6366F1" stroke-width="1.5" fill="none" stroke-dasharray="3 3" stroke-linecap="round" />
                <path d="M250 47 V72" stroke="#6366F1" stroke-width="1.5" fill="none" stroke-dasharray="3 3" stroke-linecap="round" />

                <circle cx="250" cy="34" r="13" fill="#2B3545" stroke="#6366F1" stroke-width="2" />
                <g transform="translate(60 10)" fill="none" stroke="#A5B4FC" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M184 23 A6.5 6.5 0 0 1 195.5 20" />
                  <path d="M195.5 16.5 L195.5 20 L192 20" />
                  <path d="M196 25 A6.5 6.5 0 0 1 184.5 28" />
                  <path d="M184.5 31.5 L184.5 28 L188 28" />
                </g>

                <path d="M10 134 H198 L192 144 Q191 146 188 146 H20 Q17 146 16 144 Z" fill="#47546B" />
                <rect x="88" y="134" width="32" height="4" rx="2" fill="#364256" />
                <rect x="24" y="30" width="160" height="104" rx="8" fill="#364256" stroke="#47546B" stroke-width="2" />
                <rect x="32" y="38" width="144" height="88" rx="3" fill="#2B3545" />
                <rect x="40" y="46" width="128" height="56" rx="4" fill="#4F46E5" />
                <circle cx="104" cy="74" r="13" fill="#FFFFFF" />
                <path d="M100 67 L100 81 L111 74 Z" fill="#4F46E5" />
                <rect x="40" y="108" width="128" height="5" rx="2.5" fill="#47546B" />
                <rect x="40" y="108" width="70" height="5" rx="2.5" fill="#F59E0B" />
                <circle cx="110" cy="110.5" r="4.5" fill="#FFFFFF" />
                <rect x="40" y="117" width="50" height="4" rx="2" fill="#5B6B85" />

                <rect x="196" y="74" width="96" height="72" rx="8" fill="#364256" stroke="#47546B" stroke-width="2" />
                <rect x="202" y="80" width="84" height="60" rx="3" fill="#2B3545" />
                <rect x="208" y="86" width="72" height="32" rx="3" fill="#4F46E5" />
                <circle cx="244" cy="102" r="8" fill="#FFFFFF" />
                <path d="M241.5 98 L241.5 106 L248 102 Z" fill="#4F46E5" />
                <rect x="208" y="124" width="72" height="4" rx="2" fill="#47546B" />
                <rect x="208" y="124" width="39" height="4" rx="2" fill="#F59E0B" />
                <circle cx="247" cy="126" r="3.5" fill="#FFFFFF" />
                <rect x="208" y="132" width="34" height="3" rx="1.5" fill="#5B6B85" />

                <rect x="304" y="50" width="44" height="92" rx="9" fill="#364256" stroke="#47546B" stroke-width="2" />
                <rect x="309" y="58" width="34" height="76" rx="4" fill="#2B3545" />
                <rect x="319" y="53" width="14" height="3" rx="1.5" fill="#1E2530" />
                <rect x="313" y="66" width="26" height="26" rx="3" fill="#4F46E5" />
                <circle cx="326" cy="79" r="6" fill="#FFFFFF" />
                <path d="M324 76 L324 82 L329 79 Z" fill="#4F46E5" />
                <rect x="313" y="98" width="26" height="4" rx="2" fill="#47546B" />
                <rect x="313" y="98" width="14" height="4" rx="2" fill="#F59E0B" />
                <circle cx="327" cy="100" r="3" fill="#FFFFFF" />
                <rect x="313" y="108" width="20" height="3" rx="1.5" fill="#5B6B85" />
                <rect x="313" y="115" width="14" height="3" rx="1.5" fill="#47546B" />
              </svg>
            </div>
          </RevealLeft>
          <RevealRight delay={0.1}>
            <h2 className="mb-2 text-xl font-bold">Learn on Any Device</h2>
            <p className="text-muted-foreground">Continue where you left off on your phone, tablet, or computer.</p>
          </RevealRight>
        </div>

        {/* sixth paragraph */}

        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <RevealLeft>
            <h2 className="mb-2 text-xl font-bold">Community Support</h2>
            <p className="text-muted-foreground">Ask questions, share ideas, and learn alongside other students.</p>
          </RevealLeft>
          <RevealRight delay={0.1}>
            <div className="flex h-55 items-center overflow-hidden rounded-xl border border-[#262b34] bg-[#161a21] p-4 text-white shadow-sm [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-[360px]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180" width="360" height="180" role="img" aria-labelledby="t d">
                <title id="t">Community support illustration</title>
                <desc id="d">Three smiling students, each with a speech bubble showing a question mark, a lightbulb idea and a heart, plus smaller chat bubbles, showing students asking questions and sharing ideas together.</desc>

                <circle cx="204" cy="10" r="2.5" fill="#A5B4FC" />
                <circle cx="10" cy="64" r="2" fill="#FBBF24" />
                <circle cx="352" cy="62" r="2.5" fill="#A5B4FC" />
                <path d="M330 30 h8 M334 26 v8" stroke="#818CF8" stroke-width="1.8" stroke-linecap="round" />

                <rect x="12" y="98" width="36" height="24" rx="8" fill="#2B3545" />
                <path d="M20 121 L16 132 L30 121 Z" fill="#2B3545" />
                <circle cx="30" cy="110" r="7" fill="#10B981" />
                <path d="M26.5 110 l2.5 2.5 l4.5 -5" stroke="#FFFFFF" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />

                <rect x="312" y="98" width="36" height="24" rx="8" fill="#2B3545" />
                <path d="M322 121 L318 132 L332 121 Z" fill="#2B3545" />
                <circle cx="322" cy="110" r="2.5" fill="#818CF8" />
                <circle cx="330" cy="110" r="2.5" fill="#818CF8" />
                <circle cx="338" cy="110" r="2.5" fill="#818CF8" />

                <rect x="62" y="22" width="56" height="42" rx="12" fill="#2B3545" />
                <path d="M82 63 L90 75 L98 63 Z" fill="#2B3545" />
                <path d="M84 38 C84 32 96 32 96 39 C96 45 90 45 90 50" stroke="#F59E0B" stroke-width="3" fill="none" stroke-linecap="round" />
                <circle cx="90" cy="57" r="2" fill="#F59E0B" />

                <rect x="152" y="22" width="56" height="42" rx="12" fill="#2B3545" />
                <path d="M172 63 L180 75 L188 63 Z" fill="#2B3545" />
                <circle cx="180" cy="40" r="8" fill="#F59E0B" />
                <path d="M169 40 h3 M188 40 h3" stroke="#FDE68A" stroke-width="2" stroke-linecap="round" />
                <rect x="176" y="48" width="8" height="4" rx="1.5" fill="#FDE68A" />
                <rect x="177" y="53" width="6" height="3" rx="1.5" fill="#94A3B8" />

                <rect x="242" y="22" width="56" height="42" rx="12" fill="#2B3545" />
                <path d="M262 63 L270 75 L278 63 Z" fill="#2B3545" />
                <path d="M270 54 C258 46 258 34 265 34 C268 34 270 36 270 38 C270 36 272 34 275 34 C282 34 282 46 270 54 Z" fill="#EF4444" />

                <line x1="40" y1="172" x2="320" y2="172" stroke="#3D4A5F" stroke-width="2" stroke-linecap="round" />

                <rect x="85" y="122" width="10" height="14" fill="#B07445" />
                <path d="M60 172 Q60 134 90 134 Q120 134 120 172 Z" fill="#6366F1" />
                <path d="M84 134 L90 144 L96 134 Z" fill="#E0E7FF" />
                <circle cx="90" cy="112" r="16" fill="#C68B59" />
                <path d="M74 108 C72 92 84 94 90 94 C96 94 108 92 106 108 C102 102 96 100 90 100 C84 100 78 102 74 108 Z" fill="#6B4226" />
                <circle cx="84.5" cy="113" r="1.6" fill="#1F2937" />
                <circle cx="95.5" cy="113" r="1.6" fill="#1F2937" />
                <path d="M85 119 Q90 123 95 119" stroke="#7C2D12" stroke-width="1.5" fill="none" stroke-linecap="round" />

                <path d="M161 130 C158 96 172 92 180 92 C188 92 202 96 199 130 Q180 126 161 130 Z" fill="#7C3F1D" />
                <rect x="175" y="122" width="10" height="14" fill="#DDA85F" />
                <path d="M150 172 Q150 134 180 134 Q210 134 210 172 Z" fill="#10B981" />
                <path d="M174 134 L180 144 L186 134 Z" fill="#D1FAE5" />
                <circle cx="180" cy="112" r="16" fill="#F1C27D" />
                <path d="M164 108 C166 96 180 96 182 96 C192 96 196 100 196 108 C188 102 176 103 164 108 Z" fill="#7C3F1D" />
                <circle cx="174.5" cy="113" r="1.6" fill="#1F2937" />
                <circle cx="185.5" cy="113" r="1.6" fill="#1F2937" />
                <path d="M175 119 Q180 123 185 119" stroke="#7C2D12" stroke-width="1.5" fill="none" stroke-linecap="round" />

                <circle cx="270" cy="90" r="8" fill="#78350F" />
                <rect x="265" y="122" width="10" height="14" fill="#94592F" />
                <path d="M240 172 Q240 134 270 134 Q300 134 300 172 Z" fill="#F472B6" />
                <path d="M264 134 L270 144 L276 134 Z" fill="#FCE7F3" />
                <circle cx="270" cy="112" r="16" fill="#A86A3D" />
                <path d="M254 108 C252 92 264 94 270 94 C276 94 288 92 286 108 C282 102 276 100 270 100 C264 100 258 102 254 108 Z" fill="#78350F" />
                <circle cx="264.5" cy="113" r="1.6" fill="#1F2937" />
                <circle cx="275.5" cy="113" r="1.6" fill="#1F2937" />
                <path d="M265 119 Q270 123 275 119" stroke="#7C2D12" stroke-width="1.5" fill="none" stroke-linecap="round" />
              </svg>
            </div>
          </RevealRight>
        </div>
      </div>

      {/* Fuetured course section */}

      <div className="mb-30">
        <RevealUp>
          <h2 className="mb-10 mt-14 px-5 text-center text-3xl font-bold text-teal-700 dark:text-teal-400 md:text-4xl">
            Featured Courses
          </h2>
        </RevealUp>

        <motion.div
          className="mx-auto  grid max-w-6xl grid-cols-1 gap-8 px-5 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={staggerContainer}
        >
          {[1, 2, 3].map((val) => (
            <motion.div key={val} variants={staggerItem} whileHover={{ y: -6 }}>
              <div
                className="group w-full overflow-hidden rounded-xl border bg-card shadow-md transition-shadow hover:shadow-xl"
                key={val}
              >
                <div className="m-2 overflow-hidden rounded-lg border">
                  <img
                    src={'course.image.image_url'}
                    alt={'course.title'}
                    className="h-37.5 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-2 p-3 text-sm">
                  <h6 className="font-medium leading-tight line-clamp-2">
                    {'course.title'}
                  </h6>
                  <p className="text-xs text-muted-foreground">
                    Created: {'course.instructorId.name'} <br />
                    Category: {'course.category'} <br />
                    Topic: {'course.subCategory'} <br />
                    Price: {'course.price'}
                  </p>
                  <div className="space-y-1">
                    <Button
                      type="button"
                      // onClick={() =>
                      //   navigate(`/user/courseDetailes/${course._id}`)
                      // }
                      className="w-full cursor-pointer bg-teal-500 text-sm text-white transition-colors hover:bg-teal-600"
                    >
                      View Details
                    </Button>
                    <Button
                      type="button"
                      // onClick={() => course.students.some((student) => student._id == userId) || plans.some((sub) => sub.subscriptionId.instructorId._id == course.instructorId._id) ? navigate(`/user/playCourse/${course._id}`) : cart?.courses.some((cour) => cour._id == course._id) ? navigate('/user/cart') : handleCart(course._id)}
                      className="w-full cursor-pointer bg-teal-500 text-sm text-white transition-colors hover:bg-teal-600"
                    >
                      {/* {course.students.some((student) => student._id == userId) || plans.some((sub) => sub.subscriptionId.instructorId._id == course.instructorId._id) ? "Go To Class" : cart?.courses.some((cour) => cour._id == course._id) ? "Go To Cart" : "Add To Cart"} */}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>


      </div>

      {/*  best instructors */}

      <div className="mx-5 mb-14">
        <RevealUp>
          <div className="mb-8 max-w-2xl">
            <h2 className="text-3xl font-bold text-teal-700 dark:text-teal-400 md:text-4xl">
              Meet the instructors
            </h2>
            <p className="mt-2 font-medium">Learn from People Who've Done It</p>
            <p className="text-muted-foreground">
              Our instructors are professionals and educators who are passionate about teaching. Each course is reviewed for quality before it goes live.
            </p>
          </div>
        </RevealUp>
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={staggerContainer}
        >
          {[1, 2, 3].map((val) => (
            <motion.div key={val} variants={staggerItem} whileHover={{ y: -6 }}>
              <div className="group m-1 overflow-hidden rounded-xl border bg-card p-5 transition-shadow hover:shadow-lg">
                <img
                  src={'course.image.image_url'}
                  alt={'course.title'}
                  className="h-37.5 w-full rounded-lg border object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="mt-3 block font-semibold">Ansif</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">web development</span>
                  <span className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">* 4.5</span>
                  <span className="rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">455k ratings</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

      </div>

      {/* popular categories */}

      <div className="mb-10 space-y-5 px-10">
        <RevealUp>
          <h2 className="text-3xl font-bold text-teal-700 dark:text-teal-400 md:text-4xl">
            Popular categories
          </h2>
        </RevealUp>

        <div className="space-y-5">
          <p className="leading-loose">
            <span className="cursor-pointer font-bold text-blue-600 transition-colors hover:text-teal-600 hover:underline underline-offset-2"> Web Development </span>|
            <span className="cursor-pointer font-bold text-blue-600 transition-colors hover:text-teal-600 hover:underline underline-offset-2"> Data Science </span>|
            <span className="cursor-pointer font-bold text-blue-600 transition-colors hover:text-teal-600 hover:underline underline-offset-2"> Digital Marketing </span>|
            <span className="cursor-pointer font-bold text-blue-600 transition-colors hover:text-teal-600 hover:underline underline-offset-2"> Graphic Design </span>|
            <span className="cursor-pointer font-bold text-blue-600 transition-colors hover:text-teal-600 hover:underline underline-offset-2"> Business & Finance </span> |
            <span className="cursor-pointer font-bold text-blue-600 transition-colors hover:text-teal-600 hover:underline underline-offset-2"> Personal Development </span>|
            <span className="cursor-pointer font-bold text-blue-600 transition-colors hover:text-teal-600 hover:underline underline-offset-2"> Languages </span>|
            <span className="cursor-pointer font-bold text-blue-600 transition-colors hover:text-teal-600 hover:underline underline-offset-2"> Exam Preparation </span>|
          </p>

          <RevealLeft >

            <button
              className="group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-teal-300 to-lime-300 p-0.5 text-sm font-medium text-gray-900 transition-transform active:scale-95 focus:outline-none focus:ring-4 focus:ring-lime-200 dark:text-white dark:focus:ring-lime-800"
            >
              <span className="relative rounded-md bg-white px-5 py-2.5 transition-all duration-200 group-hover:bg-transparent dark:bg-gray-900 dark:group-hover:bg-transparent">
                Explore All Categories
              </span>
              {" "}<ArrowRightCircleIcon className="animate-pulse " />
            </button>

          </RevealLeft>
        </div>

      </div>

      {/* quates section */}
      <div className="mx-10 mb-10 space-y-5">
        <RevealUp>
          <h2 className="text-3xl font-bold text-teal-700 dark:text-teal-400 md:text-4xl">
            What Our Learners Say
          </h2>
        </RevealUp>
        <RevealScale delay={0.2} className="grid grid-cols-1 gap-5 md:grid-cols-4">
          {testimonials.map((val: { quote: string, name: string, role: string }) => (
            <div key={val.name} className="flex flex-col space-y-4 rounded-xl border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-10 w-10 text-teal-500"
                fill="currentColor"
                transform="rotate(180)"
              >
                <path d="M6.5 5C4.57 5 3 6.57 3 8.5S4.57 12 6.5 12H8c-.2 3-1.5 5-4 6v2c4.67-1.33 7-4.67 7-10V8.5C11 6.57 9.43 5 7.5 5h-1zm10 0C14.57 5 13 6.57 13 8.5S14.57 12 16.5 12H18c-.2 3-1.5 5-4 6v2c4.67-1.33 7-4.67 7-10V8.5C21 6.57 19.43 5 17.5 5h-1z" />
              </svg>


              <p className="flex-1 text-sm text-muted-foreground">{val.quote}</p>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-10 w-10 text-end ml-auto text-teal-500"
                fill="currentColor"
              >
                <path d="M6.5 5C4.57 5 3 6.57 3 8.5S4.57 12 6.5 12H8c-.2 3-1.5 5-4 6v2c4.67-1.33 7-4.67 7-10V8.5C11 6.57 9.43 5 7.5 5h-1zm10 0C14.57 5 13 6.57 13 8.5S14.57 12 16.5 12H18c-.2 3-1.5 5-4 6v2c4.67-1.33 7-4.67 7-10V8.5C21 6.57 19.43 5 17.5 5h-1z" />
              </svg>
              <span className="font-bold">{val.name}</span>
              <br />
              <span className="text-sm text-muted-foreground">{val.role}</span>
            </div>
          ))}
        </RevealScale>

      </div>



      {/*  Q & A Area */}

      <FaqPage />

      <div className="mx-5 my-10 grid grid-cols-1 items-center gap-5 md:grid-cols-2">
        <RevealLeft>
          <div
            className="relative flex h-62.5 flex-col items-center justify-center overflow-hidden rounded-xl text-white shadow-lg"
            style={{
              backgroundImage: `linear-gradient(
                      rgba(4, 18, 19, 0.35),
                  rgba(10, 10, 10, 0.65)
                    ), url(${Forteachers})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <span className="text-xl font-semibold md:text-2xl md:font-bold">
              FOR INSTRUCTORS
            </span>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                type="button"
                onClick={() => navigate("/instructor/login")}
                className={
                  "mt-3 cursor-pointer rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                }
              >
                Start a class today
              </Button>
            </motion.div>
          </div>
        </RevealLeft>
        <RevealRight >
          <div
            className="relative flex h-62.5 flex-col items-center justify-center overflow-hidden rounded-xl text-white shadow-lg"
            style={{
              backgroundImage: `linear-gradient(
                      rgba(4, 18, 19, 0.35),
                  rgba(10, 10, 10, 0.65)
                    ), url(${Forstudents})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <span className="text-xl font-semibold md:text-2xl md:font-bold">
              FOR STUDENTS
            </span>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                type="button"
                onClick={() => navigate("/user/courses")}
                className={
                  "mt-3 cursor-pointer rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25"
                }
              >
                Explore our Courses
              </Button>
            </motion.div>
          </div>
        </RevealRight>
      </div>



      <RevealScale>
        <div className="m-5 rounded-2xl border border-[#262b34] bg-[#161a21] px-6 py-12 text-center text-white">
          <h3 className="text-2xl font-semibold">Ready to Start Learning?</h3>
          <p className="mx-auto mt-2 max-w-xl text-white/70">
            Join thousands of learners building new skills with EduHub. Your next opportunity starts with one lesson.
          </p>

          <motion.div className="mt-4 inline-block" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              type="button"
              onClick={() => navigate("/signUp")}
              className={
                "cursor-pointer rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
              }
            >
              Create Your Free Account
            </Button>
          </motion.div>
        </div>
      </RevealScale>

      <Footer />
    </div>
  );
};

export default Home;
