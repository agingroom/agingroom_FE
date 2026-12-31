import { request, uploadToStorage } from './client'

/** USER-01 */
export const checkNicknameAvailable = async (signupToken: string, nickname: string) => {
  const { isAvailable } = await request<{ isAvailable: boolean }>({
    url: '/users/nickname/check',
    params: { nickname },
    token: signupToken,
  })
  return isAvailable
}

interface UploadTicket {
  uploadUrl: string
  profileImageKey: string
  contentType: string
}

/** USER-03. 업로드 주소를 받아 S3에 바로 올린다. 돌려준 값은 가입 완료 요청에 넣는다 */
export const uploadProfileImage = async (signupToken: string, file: File) => {
  const { uploadUrl, profileImageKey, contentType } = await request<UploadTicket>({
    method: 'post',
    url: '/users/profile-image/presigned-url',
    data: {
      // 서버는 확장자가 jpg, jpeg, png인지 검사한다. .jfif 같은 jpeg 파일도 올릴 수 있게 이름을 맞춘다
      fileName: file.type === 'image/png' ? 'profile.png' : 'profile.jpg',
      contentType: file.type,
      fileSize: file.size,
    },
    token: signupToken,
  })
  await uploadToStorage(uploadUrl, file, contentType)
  return profileImageKey
}
