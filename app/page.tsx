import WelcomeBar from "@/components/home/WelcomeBar";
import MainSlider from "@/components/home/MainSlider";
import WeekHighlightsSection from "@/components/home/WeekHighlightsSection";
import VehicleSelector from "@/components/home/VehicalSelector";
import AudioEqupments from "@/components/home/AudioEqupments";
import Recomended from "@/components/home/Recomended";
import DigitalClusterSection from "@/components/home/DigitalClusterSection";
import SteeringWheelSection from "@/components/home/StreeringWheel";
import Accesories from "@/components/home/Accesories";
import ContactSupport from "@/components/home/ContactSupport";
import { Container } from "@/components/home/HomeUI";

export default function Home() {
  return (
    <div className="bg-kayhan-mist pb-4">
      <WelcomeBar />
      <Container className="pt-6">
        <MainSlider />
      </Container>
      <WeekHighlightsSection />
      <DigitalClusterSection />
      <VehicleSelector />
      <AudioEqupments />
      <Recomended />
      <SteeringWheelSection />
      <Accesories />
      <ContactSupport />
    </div>
  );
}
