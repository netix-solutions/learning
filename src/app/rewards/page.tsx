import { redirect } from 'next/navigation';
import { getSessionProfile } from '@/lib/auth';
import { getMyGarden } from '@/app/actions/garden';
import { getMyTrain } from '@/app/actions/train';
import { LearningRewards } from '@/components/LearningRewards';
export const metadata={title:'My rewards — SunSharp',robots:{index:false}};
export default async function RewardsPage(){const {user,profile}=await getSessionProfile();if(!user)redirect('/kids');if(profile?.role!=='student')redirect('/parent');const [garden,train]=await Promise.all([getMyGarden(),getMyTrain().catch(()=>undefined)]);return <main data-grade={profile.grade} className="app-screen grade-home kid-page"><h1 className="sr-only">Your little worlds</h1><LearningRewards grade={profile.grade} initialGarden={garden} initialTrain={train}/></main>;}
