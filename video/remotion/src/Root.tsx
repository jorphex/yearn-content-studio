import React from 'react';
import {Composition} from 'remotion';
import {Film as BrandCard} from './compositions/brand-card/Film';
import {FPS, FRAMES as BRAND_FRAMES} from './compositions/brand-card/timeline';
import {Film as Allocation} from './compositions/allocation/Film';
import {FPS as ALLOC_FPS, FRAMES as ALLOC_FRAMES} from './compositions/allocation/timeline';

import {Film as Keepers} from './compositions/keepers/Film';
import {FPS as KEEP_FPS, FRAMES as KEEP_FRAMES} from './compositions/keepers/timeline';

import {Film as Harvest} from './compositions/harvest/Film';
import {FPS as HARV_FPS, FRAMES as HARV_FRAMES} from './compositions/harvest/timeline';

import {Film as ChainMap} from './compositions/chainmap/Film';
import {FPS as CHAIN_FPS, FRAMES as CHAIN_FRAMES} from './compositions/chainmap/timeline';

import {Film as Cooldown} from './compositions/cooldown/Film';
import {FPS as COOL_FPS, FRAMES as COOL_FRAMES} from './compositions/cooldown/timeline';

import {Film as StyFI} from './compositions/styfi/Film';
import {FPS as STY_FPS, FRAMES as STY_FRAMES} from './compositions/styfi/timeline';

import {Film as StyFIGov} from './compositions/styfigov/Film';
import {FPS as STYG_FPS, FRAMES as STYG_FRAMES} from './compositions/styfigov/timeline';

import {Film as YBold} from './compositions/ybold/Film';
import {FPS as YBOLD_FPS, FRAMES as YBOLD_FRAMES} from './compositions/ybold/timeline';

import {Film as Lockers} from './compositions/lockers/Film';
import {FPS as LK_FPS, FRAMES as LK_FRAMES} from './compositions/lockers/timeline';

import {Film as StyfiPromo} from './compositions/styfipromo/Film';
import {FPS as STYP_FPS, FRAMES as STYP_FRAMES} from './compositions/styfipromo/timeline';

import {Film as LockedYvUsdPromo, FPS as LOCKED_FPS, FRAMES as LOCKED_FRAMES} from './compositions/locked-yvusd-promo/Film';
import {LockedYvUsdStables, FRAMES as STABLES_FRAMES} from './compositions/locked-yvusd-stables/Film';
import {Film as YBoldRatePromo, FPS as BOLD_RATE_FPS, FRAMES as BOLD_RATE_FRAMES} from './compositions/ybold-rate-promo/Film';
import {Film as UsdsRatePromo, FPS as USDS_RATE_FPS, FRAMES as USDS_RATE_FRAMES} from './compositions/usds-rate-promo/Film';
import {Film as YvSwanRatePromo, FPS as SWAN_RATE_FPS, FRAMES as SWAN_RATE_FRAMES} from './compositions/yvswan-rate-promo/Film';
import {Film as YybRatePromo, FPS as YYB_RATE_FPS, FRAMES as YYB_RATE_FRAMES} from './compositions/yyb-rate-promo/Film';
import {YHelperHarvest} from './compositions/yhelper-promo/Harvest';
import {YHelperFlex} from './compositions/yhelper-promo/Flex';
import {YHelperFlexShowcase, SHOWCASE_FRAMES} from './compositions/yhelper-promo/FlexShowcase';
import {YHelperStaking} from './compositions/yhelper-promo/Staking';
import {YearnWrappedRelease, FRAMES as WRAPPED_FRAMES} from './compositions/yearn-wrapped-release/Film';
import {Film as NewYearBunting} from './compositions/new-year-bunting/Film';
import {FRAMES as BUNTING_FRAMES, FPS as BUNTING_FPS} from './compositions/new-year-bunting/timeline';
import {FRAMES as YHELPER_FRAMES, EXTENDED_FRAMES as YHELPER_EXTENDED_FRAMES} from './compositions/yhelper-promo/Stage';

export const Root: React.FC = () => (
  <>
    <Composition id="BrandCard" component={BrandCard} width={1080} height={1080} fps={FPS} durationInFrames={BRAND_FRAMES}/>
    <Composition id="Allocation" component={Allocation} width={1080} height={1080} fps={ALLOC_FPS} durationInFrames={ALLOC_FRAMES}/>
    <Composition id="Keepers" component={Keepers} width={1080} height={1080} fps={KEEP_FPS} durationInFrames={KEEP_FRAMES}/>
    <Composition id="Harvest" component={Harvest} width={1080} height={1080} fps={HARV_FPS} durationInFrames={HARV_FRAMES}/>
    <Composition id="ChainMap" component={ChainMap} width={1080} height={1080} fps={CHAIN_FPS} durationInFrames={CHAIN_FRAMES}/>
    <Composition id="Cooldown" component={Cooldown} width={1080} height={1080} fps={COOL_FPS} durationInFrames={COOL_FRAMES}/>
    <Composition id="StyFI" component={StyFI} width={1080} height={1080} fps={STY_FPS} durationInFrames={STY_FRAMES}/>
    <Composition id="StyFIGov" component={StyFIGov} width={1080} height={1080} fps={STYG_FPS} durationInFrames={STYG_FRAMES}/>
    <Composition id="YBold" component={YBold} width={1080} height={1080} fps={YBOLD_FPS} durationInFrames={YBOLD_FRAMES}/>
    <Composition id="Lockers" component={Lockers} width={1080} height={1080} fps={LK_FPS} durationInFrames={LK_FRAMES}/>
    <Composition id="StyfiPromo" component={StyfiPromo} width={1080} height={1080} fps={STYP_FPS} durationInFrames={STYP_FRAMES}/>
    <Composition id="LockedYvUsdPromo" component={LockedYvUsdPromo} width={1080} height={1080} fps={LOCKED_FPS} durationInFrames={LOCKED_FRAMES}/>
    <Composition id="LockedYvUsdPromoLogo" component={LockedYvUsdPromo} defaultProps={{keepLogo: true}} width={1080} height={1080} fps={LOCKED_FPS} durationInFrames={LOCKED_FRAMES}/>
    <Composition id="LockedYvUsdStables" component={LockedYvUsdStables} width={1080} height={1080} fps={LOCKED_FPS} durationInFrames={STABLES_FRAMES}/>
    <Composition id="YBoldRatePromo" component={YBoldRatePromo} width={1080} height={1080} fps={BOLD_RATE_FPS} durationInFrames={BOLD_RATE_FRAMES}/>
    <Composition id="UsdsRatePromo" component={UsdsRatePromo} width={1080} height={1080} fps={USDS_RATE_FPS} durationInFrames={USDS_RATE_FRAMES}/>
    <Composition id="YvSwanRatePromo" component={YvSwanRatePromo} width={1080} height={1080} fps={SWAN_RATE_FPS} durationInFrames={SWAN_RATE_FRAMES}/>
    <Composition id="YybRatePromo" component={YybRatePromo} width={1080} height={1080} fps={YYB_RATE_FPS} durationInFrames={YYB_RATE_FRAMES}/>
    <Composition id="YHelperHarvest" component={YHelperHarvest} width={1080} height={1080} fps={FPS} durationInFrames={YHELPER_FRAMES}/>
    <Composition id="YHelperFlex" component={YHelperFlex} width={1080} height={1080} fps={FPS} durationInFrames={YHELPER_EXTENDED_FRAMES}/>
    <Composition id="YHelperFlexShowcase" component={YHelperFlexShowcase} width={1080} height={1080} fps={FPS} durationInFrames={SHOWCASE_FRAMES}/>
    <Composition id="YHelperStaking" component={YHelperStaking} width={1080} height={1080} fps={FPS} durationInFrames={YHELPER_EXTENDED_FRAMES}/>
    <Composition id="YearnWrappedRelease" component={YearnWrappedRelease} width={1080} height={1080} fps={FPS} durationInFrames={WRAPPED_FRAMES}/>
    <Composition id="NewYearBunting" component={NewYearBunting} width={1080} height={1080} fps={BUNTING_FPS} durationInFrames={BUNTING_FRAMES}/>
  </>
);
