export default import.meta.glob<string>('./media/*.{mp4,webp}', { eager:true, query:'?url', import:'default' })
