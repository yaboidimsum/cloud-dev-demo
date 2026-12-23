import { notFound } from "next/navigation";
import SpotifyTimelineCard from "@/components/arts/SpotifyTimelineCard/spotify-timeline-card";

export const metadata = { title: "Experimental", robots: { index: false, follow: false } };

export default function Experimental() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center">
      <div className="overflow-hidden rounded-4xl">
        <SpotifyTimelineCard
          user="awann ⛅"
          song="Sexy To Someone"
          artist="Clairo"
          album="Charm"
          profileImage="https://avatars.githubusercontent.com/u/124599?v=4"
          albumImage="https://i.scdn.co/image/ab67616d0000b273193c2fafdce8f116b5ca0a78"
          gradientColor="#0E0E0E"
        />
        <SpotifyTimelineCard
          user="peggy"
          song="Rain"
          artist="Sunday (1994)"
          album="Devotion"
          profileImage="https://scontent-cgk2-2.cdninstagram.com/v/t51.2885-19/435274715_400251902639425_2568560913834926441_n.jpg?stp=dst-jpg_s150x150_tt6&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLmRqYW5nby45NTguYzIifQ&_nc_ht=scontent-cgk2-2.cdninstagram.com&_nc_cat=101&_nc_oc=Q6cZ2QH1Q3A2W68oQz-I5GhkfpHFVHgB57Lsx_Yp3WfwcidP2iRDOc5iSg_wJp-jK0KOSQo&_nc_ohc=DpqMMez8cGkQ7kNvwE7qmsR&_nc_gid=vLhoW9DLu-5r-heT_qaBlQ&edm=AOQ1c0wBAAAA&ccb=7-5&oh=00_Afiluc0eu64JQH1iMRSHB9eTqfa_YOBGbp2hZAaQvsTgxw&oe=6919F4A1&_nc_sid=8b3546"
          albumImage="https://images.genius.com/cad3deb94d7f3e0b26d1a2837626389b.1000x1000x1.jpg"
          gradientColor="#0E0E0E"
        />
        <SpotifyTimelineCard
          user="invisigal "
          song="RAWFEAR"
          artist="Twenty One Pilots"
          album="Breach"
          profileImage="https://static.wikia.nocookie.net/dispatch/images/5/57/Invisigal_mugshot.png/revision/latest?cb=20251104164510"
          albumImage="https://static.wikia.nocookie.net/twenty-one-pilots/images/9/9e/Breach.jpg/revision/latest?cb=20250521165146"
          gradientColor="#0E0E0E"
        />
        <SpotifyTimelineCard
          user="lucy🌙"
          song="Know You Naked"
          artist="LANY"
          album="Soft"
          profileImage="https://i.pinimg.com/736x/15/32/58/153258e920f5df9a7a0bbb5a5da08b63.jpg"
          albumImage="https://i.scdn.co/image/ab67616d0000b2731826ebf3d171e17a23f59502"
          gradientColor="#0E0E0E"
        />
      </div>
    </div>
  );
}
