
import {
    Agent,
    ClaimFormat,
    DidKey,
    W3cCredential,
    w3cDate,
  } from '@credo-ts/core'
  
  import { AskarModule } from '@credo-ts/askar'
  import { agentDependencies } from '@credo-ts/node'
  import { NativeAskar } from '@openwallet-foundation/askar-nodejs'

  
  const agent = new Agent({
    dependencies: agentDependencies,
    modules: {
        askar: new AskarModule({
          askar: NativeAskar,
          enableStorage: true,
          store: {
            id: 'digital-identity-wallet',
            key: 'my-test-wallet-key-123456',
          },
        }),
      },
  })
  
  async function main() {
    await agent.initialize()
  
    // Create issuer DID
    const issuerResult = await agent.dids.create({
      method: 'key',
      options: {
        createKey: { type: { kty: 'OKP', crv: 'Ed25519' } },
      },
    })
  
    if (issuerResult.didState.state !== 'finished')
      throw new Error('Issuer DID creation failed')
  
    const issuerDid = issuerResult.didState.did
    const issuerDidUrl =
      issuerDid + '#' + DidKey.fromDid(issuerDid).publicJwk.fingerprint
  
    console.log('Issuer DID:', issuerDid)
  
    // Create holder DID
    const holderResult = await agent.dids.create({
      method: 'key',
      options: {
        createKey: { type: { kty: 'OKP', crv: 'Ed25519' } },
      },
    })
  
    if (holderResult.didState.state !== 'finished')
      throw new Error('Holder DID creation failed')
  
    const holderDid = holderResult.didState.did
    console.log('Holder DID:', holderDid)
  
    // Create credential
    const credential = W3cCredential.fromJson({
      '@context': ['https://www.w3.org/2018/credentials/v1'],
      type: ['VerifiableCredential', 'StudentIdentity'],
      issuer: issuerDid,
      issuanceDate: w3cDate(Date.now()),
      credentialSubject: {
        id: holderDid,
        studentName: 'Student Demo',
        studentId: '12345',
        course: 'B.Tech CSE',
        university: 'MIT ADT University',
      },
    })
  
    // Sign credential
    const signedCredential =
      await agent.w3cCredentials.signCredential<ClaimFormat.JwtVc>({
        format: ClaimFormat.JwtVc,
        credential,
        alg: 'EdDSA',
        verificationMethod: issuerDidUrl,
      })
  
    console.log('\nCredential issued and signed!')
  
    // Verify credential
    const result = await agent.w3cCredentials.verifyCredential({
      credential: signedCredential.serializedJwt,
      trustedIssuers: [{ method: 'did', issuance: issuerDid }],
    })
  
    console.log('\nVerification result:', result.isValid)
  
    if (result.isValid) {
      console.log('Credential is valid!')
    } else {
      console.log('Credential verification failed')
      console.log(result.error)
    }
  
    console.log('\nSigned credential:')
    console.log(signedCredential.serializedJwt)
  
    await agent.shutdown()
  }
  
  main().catch(console.error)
  