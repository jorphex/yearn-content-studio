import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile, cancelRender} from 'remotion';
import {loadFont} from '@remotion/fonts';

export type Assets = {symbol: string; usdc: string; vault: string; icons: [string, string, string, string]; robots: [string]};
export const useAssets = () => {
  const [assets, setAssets] = useState<Assets | null>(null);
  const [handle] = useState(() => delayRender('Yearn symbol, USDC mark, vault safe, strategy icons, robot icon and Aeonik fonts'));
  useEffect(() => {
    let stopped = false;
    Promise.all([
      loadFont({family: 'Aeonik', url: staticFile('fonts/Aeonik-Regular.ttf'), weight: '400', style: 'normal'}),
      loadFont({family: 'Aeonik', url: staticFile('fonts/Aeonik-Bold.ttf'), weight: '700', style: 'normal'}),
      loadFont({family: 'AeonikMono', url: staticFile('fonts/AeonikMono-Regular.woff2'), weight: '400', style: 'normal'}),
      loadFont({family: 'AeonikMono', url: staticFile('fonts/AeonikMono-Bold.woff2'), weight: '700', style: 'normal'}),
      loadFont({family: 'AeonikFono', url: staticFile('fonts/AeonikFono-Regular.otf'), weight: '400', style: 'normal'}),
      loadFont({family: 'AeonikFono', url: staticFile('fonts/AeonikFono-Bold.otf'), weight: '700', style: 'normal'}),
    ]).then(() => {
      if (stopped) return;
      setAssets({symbol: staticFile('brand/YEARN_SYMBOL_WHITE_RGB.svg'), usdc: staticFile('tokens/usdc-token-official.svg'), vault: staticFile('brand/vault-safe.svg'), icons: [staticFile('icons/pig-money.svg'), staticFile('icons/heart-handshake.svg'), staticFile('icons/brain.svg'), staticFile('icons/device-laptop.svg')], robots: [staticFile('icons/robot.svg')]});
      continueRender(handle);
    }).catch(cancelRender);
    return () => {stopped = true;};
  }, [handle]);
  return assets;
};
