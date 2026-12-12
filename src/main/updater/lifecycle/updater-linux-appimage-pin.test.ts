import { expect, it, vi } from 'vitest'
import { UpdaterSetup } from './updater-setup'

vi.mock('electron', () => ({
  app: { isPackaged: true, getVersion: () => '1.4.306-omp.11' }
}))
vi.mock('../electron-updater-loader', () => ({
  loadElectronAutoUpdater: () => {
    throw new Error('The pinned AppImage must not load the release updater')
  }
}))

it.runIf(process.platform === 'linux')(
  'keeps the fork AppImage pinned when automatic updates are enabled',
  () => {
    const updater = new UpdaterSetup()
    updater.setupAutoUpdater(null, { getAutomaticUpdateMode: () => 'auto' })
    updater.applyAutomaticUpdatesSetting()
    expect(updater.getUpdateStatus()).toEqual({ state: 'idle' })

    updater.checkForUpdates()
    expect(updater.getUpdateStatus()).toEqual({ state: 'not-available' })

    updater.checkForUpdatesFromMenu()
    expect(updater.getUpdateStatus()).toEqual({ state: 'not-available', userInitiated: true })
  }
)
