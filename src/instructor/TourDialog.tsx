import { useEffect } from "react";
import { InstructorOverlay } from "../components/InstructorOverlay";
import { useInstructor } from "./useInstructor";

/** The guided tour. Loaded the first time someone asks for it; each new `request` starts it again. */
export default function Tour({ request }: { request: number }) {
  const { state, start, next, back, skipStep, skipAll } = useInstructor();
  useEffect(() => start(), [request, start]);
  return <InstructorOverlay state={state} onNext={next} onBack={back} onSkipStep={skipStep} onSkipAll={skipAll} />;
}
