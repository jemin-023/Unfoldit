import { diagnosticsAvailable } from '#diagnostics';
import { SelfTestCard } from '#selftest';
import { Body, Button, Card, Page } from '../ui';

export const Home = () => (
  <Page title="Home">
    <Card title="No cases yet"><Body>Adding documents starts in a later phase. Nothing has been saved on this phone.</Body></Card>
  </Page>
);
export const Cases = () => (
  <Page title="Cases">
    <Card title="Nothing saved"><Body>Your saved cases will be listed and searched here.</Body></Card>
  </Page>
);
export const Updates = () => (
  <Page title="Updates">
    <Card title="Nothing is being watched"><Body>No source has been checked. That is different from “checked, no changes”.</Body></Card>
  </Page>
);
export const Settings = ({ openProof, openEngine }: { openProof: () => void; openEngine: () => void }) => (
  <Page title="Settings">
    <Card title="Privacy"><Body>Nothing leaves this phone. Google backup and phone transfer are switched off for this app.</Body></Card>
    <SelfTestCard />
    {diagnosticsAvailable && (
      <Card title="Phase 1 check">
        <Body>Try the notices, the ONS correction and a paragraph of your own.</Body>
        <Button id="open-engine" label="Engine check" onPress={openEngine} />
      </Card>
    )}
    {diagnosticsAvailable && (
      <Card title="Phase 0 check">
        <Body>Tests the encrypted database, PDF, share, background job and voice on this phone.</Body>
        <Button id="open-proof" label="Open proof screen" onPress={openProof} />
      </Card>
    )}
  </Page>
);
