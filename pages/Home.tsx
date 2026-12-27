import React, { memo } from 'react';
import Seo from '../components/Seo';
import FlavourJourney from '../components/home/FlavourJourney';
import FizzMoment from '../components/home/FizzMoment';
import IslandStory from '../components/home/IslandStory';
import LineUp from '../components/home/LineUp';
import Distributor from '../components/distributor/Distributor';
import { useT } from '../context/LanguageContext';
import { organisation } from '../lib/site';

const Home: React.FC = () => {
  const { meta } = useT();
  return (
    <div className="page home">
      <Seo title={meta.home.title} desc={meta.home.desc} path="/" data={organisation} />
      <FlavourJourney />
      <FizzMoment />
      <IslandStory />
      <LineUp />
      <Distributor />
    </div>
  );
};

export default memo(Home);
