import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'ivv3dymp',
    dataset: 'production'
  },
  studioHost: 'samssweetsandtreats',
  deployment: {
    appId: 'bvli5dq928iv9z8rcxtesvro',
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
