import { getPayload } from 'payload'

import config from '@payload-config'

/** Shared Payload Local API entry point for services and routes. */
export async function getPayloadCMS() {
  return getPayload({ config })
}
