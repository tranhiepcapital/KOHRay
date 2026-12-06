/* KOH RAY STUDIO — option datasets (Vietnamese labels) */
window.KR = (function(){
  const styleShot = {
    exterior:["Ảnh chụp thực tế ngoại thất hoàn thiện","Ảnh render Vray"],
    interior:["Ảnh chụp thực tế nội thất hoàn thiện","Ảnh render Vray"],
    building:["Ảnh chụp thực tế công trình","Ảnh render Vray"]
  };
  const phongCach = ["Modern (Hiện đại)","Contemporary (Đương đại)","Minimalism (Tối giản)","Japandi","Japanese (Nhật Bản)","Scandinavian (Bắc Âu)","Industrial (Công nghiệp)","Tropical (Nhiệt đới)","Biophilic","Wabi-Sabi","Indochine (Đông Dương)","Neo-Classical (Tân cổ điển)","Classical (Cổ điển)","Mediterranean (Địa Trung Hải)","Colonial (Thuộc địa)","French Colonial (Pháp thuộc)","Khác (tự nhập)..."];
  const boiCanh = ["Trên một con phố ở Việt Nam","Tại vùng nông thôn Việt Nam","Trong khu đô thị cao cấp ở Việt Nam","Ở ngã 4 của đường phố Việt Nam","Trong khu vườn nhiệt đới thuộc miền quê Việt Nam","Nằm cạnh con đường làng Việt Nam, bao quanh bởi cây xanh hai bên ngôi nhà","Bên trong khu vườn kiểu châu Âu rộng rãi, sang trọng","Trên vùng đồi núi có cảnh quan thơ mộng","Bên bờ sông yên bình của Việt Nam","Trong khu dân cư ngoại ô yên tĩnh ở Việt Nam","Dưới hàng cây cổ thụ rợp bóng mát","Trên tuyến phố thương mại sầm uất giàu có ở Thành Phố Hồ Chí Minh","Xung quanh rợp bóng mát của cây sứ và cây chuối cảnh và các thực vật nhiệt đới","Khác (tự nhập)..."];
  const anhSang = ["Ánh sáng hoàng hôn, đèn nội thất bên trong nhà sáng nhẹ","Bầu trời u ám, ánh sáng overcast, không xuất hiện bóng gắt","Trời vừa mưa xong, mặt đường còn ướt, không khí trong lành","Bình minh buổi sáng với ánh sáng trong trẻo","Ánh sáng ban đêm, trời có trăng sáng","Ánh sáng tự nhiên ban ngày, buổi trưa nắng gắt","Sương mù dày vào buổi sáng sớm, mơ hồ và huyền ảo","Ánh sáng ban ngày dịu nhẹ, bầu trời màu trắng xám không có mây","Ánh sáng ban ngày rực rỡ, nắng đẹp, trời quang đãng","Nắng chiếu qua tán cây tạo hiệu ứng bóng đổ hoa nắng lên tiền cảnh và công trình","Ánh sáng ban ngày trong trẻo sau cơn mưa","Ánh sáng cuối ngày mềm mại, tông màu ấm áp","Ánh sáng blue hour dịu nhẹ sau hoàng hôn","Ánh sáng đầu tối lãng mạn, đèn bắt đầu phát sáng","Ánh sáng giữa khuya trời tối, chỉ có 1 vài ánh đèn nhẹ trong nhà","Ánh sáng tự nhiên của một ngày nắng đẹp hòa quyện cùng ánh đèn LED vàng ấm áp hắt ra từ bên trong các phòng","Khác (tự nhập)..."];
  const toneMau = ["Đen trắng (Monochrome)","Tone điện ảnh (Cinematic)","Tone tự nhiên – thực tế","Tone ấm áp (Warm & Cozy)","Tone lạnh hiện đại","Vintage / Retro","Tone pastel / mood board","Tone tương lai (Futuristic / Sci-fi)","Tone tạp chí thập niên 90","Khác (tự nhập)..."];
  const themDoiTuong = ["Người đi dạo với hiệu ứng motion blur","Ô tô đậu trước nhà","Tán cây ở góc ảnh","Cây bụi, hoa lá ở tiền cảnh","Đồ nội thất bên trong nhà","Bật đèn bên trong nhà","Rèm cửa mở nhẹ theo gió","Mặt sân còn ướt sau cơn mưa","Ánh nắng xuyên qua tán cây","Khác (tự nhập)..."];
  const gocChupExt = ["Góc chụp trực diện toàn cảnh mặt tiền căn nhà","Góc chụp 3/4 bên trái, thể hiện cả mặt tiền và hông nhà","Góc chụp 3/4 bên phải, lấy được chiều sâu công trình","Góc chụp từ trên cao nhìn xuống (drone view) toàn cảnh khuôn viên","Góc chụp từ dưới lên (low angle), nhấn mạnh chiều cao và sự bề thế","Góc chụp cận cảnh chi tiết cửa chính và vật liệu mặt tiền","Góc chụp xuyên qua hàng cây/cảnh quan để tạo khung tự nhiên","Góc chụp từ trong nhà nhìn ra sân vườn hoặc cổng","Góc chụp ban đêm với ánh sáng nhân tạo, nhấn mạnh hệ thống đèn","Góc chụp panorama quét ngang, bao trọn bối cảnh và môi trường xung quanh","Góc chụp từ trên xuống (Top-down) như một bản vẽ mặt bằng kiến trúc","Góc chụp cận cảnh chi tiết vật liệu đặc trưng","Góc chụp phản chiếu công trình trên mặt nước","Góc chụp qua khung cửa sổ nhà đối diện","Góc chụp từ ban công nhà đối diện, có các chậu cây làm tiền cảnh","Góc chụp từ người ngồi uống cà phê bên kia đường","Close shot of this image"];
  const phongChucNang = ["Phòng khách","Phòng ngủ","Nhà bếp","Phòng tắm / WC","Ban công","Phòng làm việc","Phòng ăn","Lối vào","Khác (Tự nhập)..."];
  const phongCachNoiThat = ["Hiện đại","Tối giản","Bắc Âu (Scandinavian)","Đông Dương (Indochine)","Wabi-sabi","Tân cổ điển","Sang trọng (Luxury)","Bohemian","Khác..."];
  const anhSangNoiThat = ["Ánh sáng tự nhiên ban ngày","Ánh sáng vàng ấm buổi tối","Ánh sáng dịu (trời nhiều mây)","Ánh sáng studio đều, không bóng gắt","Nắng xiên qua cửa sổ tạo vệt sáng","Đèn trắng trung tính (catalogue)","Ấm cúng, chỉ bật vài điểm đèn","Khác (tự nhập)..."];
  const gocChupInt = ["Góc chụp toàn cảnh phòng (eye-level)","Góc 3/4 lấy chiều sâu không gian","Góc từ cửa nhìn vào phòng","Góc cận cảnh khu vực chính (sofa/giường/bếp)","Góc từ trên cao nhìn xuống toàn bộ phòng","Góc nhìn ra cửa sổ/ban công","Close shot of this image"];
  const loaiFnb = ["Quán cà phê","Cà phê mang đi / kiosk","Nhà hàng món Việt","Nhà hàng Âu / bistro","Nhà hàng Nhật / Hàn / Thái / Hoa","Quán bar / pub","Tiệm bánh / bakery","Trà sữa","Khác (tự nhập)..."];

  const tyLe = ["Tự động","1:1 (Vuông)","16:9 (Ngang)","9:16 (Dọc)","4:3 (Ngang)","3:4 (Dọc)","3:2 (Ngang)","2:3 (Dọc)","21:9 (Siêu rộng)"];
  const soLuong = [1,2,4];
  const doPhanGiai = ["1K","2K","4K"];
  const models = [
    {id:"pro",label:"Nano Banana Pro (chất lượng cao nhất)",chain:["gemini-3-pro-image","gemini-3-pro-image-preview","gemini-3.1-flash-image"]},
    {id:"nano21",label:"Nano Banana 2.1",chain:["gemini-nano-banana-2.1","gemini-3.1-flash-image-preview","gemini-3.1-flash-image"]},
    {id:"nano2",label:"Nano Banana 2 (nhanh)",chain:["gemini-3.1-flash-image-preview","gemini-3.1-flash-image"]},
    {id:"lite",label:"Nano Lite (nhẹ nhất)",chain:["gemini-3.1-flash-lite-image","gemini-3.1-flash-image"]}
  ];
  const textModels=["gemini-flash-lite-latest","gemini-3.5-flash-lite","gemini-flash-latest","gemini-3.5-flash"];

  // Light Studio presets (exterior)
  const lightExt = [
    {k:"Nắng chiều 16:30",f:"warm golden late-afternoon sunlight around 16:30 at a low angle, casting long crisp shadows and grazing across the surfaces so stone and wood textures stand out"},
    {k:"Nắng gắt Midday",f:"harsh midday sunlight from high overhead in a neutral slightly cool white, with short dense shadows, strong contrast and vivid saturated colours under a bright clear sky"},
    {k:"Sáng sớm huyền ảo",f:"soft early-morning light in a cool pale gold, with a thin layer of low mist in the distance, gentle low-angle rays and long soft shadows"},
    {k:"Chạng vạng (Blue Hour)",f:"blue hour just after sunset — deep blue ambient sky light with no direct sun, while the interior and architectural lights are switched ON glowing warm amber through the windows"},
    {k:"Twilight hiện đại",f:"a high-end real-estate twilight look — gradient sky, architectural and landscape lighting switched ON with clean crisp warm accents"},
    {k:"Hoàng hôn ấm cúng",f:"warm honey-orange sunset light very low on the horizon, long soft shadows and a gentle glow wrapping around edges, cosy and relaxed"},
    {k:"Trời âm u (Overcast)",f:"soft overcast daylight — fully diffuse illumination from a uniformly grey-white sky with no direct sun and no hard shadows, materials showing their true colour and texture"},
    {k:"Mưa Cinematic",f:"a cinematic just-after-rain mood — wet reflective ground with mirror-like puddles, damp humid air, moody slightly desaturated cinematic grade"},
    {k:"Ngược sáng (Rim Light)",f:"strong backlighting with the sun behind the subject, producing a bright rim of light tracing the silhouette edges while facing surfaces sit in soft shaded ambient light"}
  ];
  const lightInt = [
    {k:"Nắng sớm qua cửa",f:"early-morning sunlight entering through the existing windows at a low angle in a pale golden tone, long crisp light streaks across floor and walls"},
    {k:"Nắng trưa qua rèm",f:"strong midday daylight filtered through sheer curtains — bright evenly diffused neutral-white illumination with soft low-contrast shadows"},
    {k:"Chiều vàng 16:30",f:"warm honey-gold late-afternoon sunlight around 16:30 raking deep into the room, long warm light patches on floor and furniture"},
    {k:"Hoàng hôn qua rèm",f:"orange-pink sunset light glowing through thin curtains, warm saturated ambience with soft haze, cinematic mood"},
    {k:"Đèn vàng buổi tối",f:"all existing lamps and ceiling lights switched ON with warm amber light, pools of light and gentle falloff, no daylight (night outside)"},
    {k:"Đèn trắng trung tính",f:"neutral white 4000K LED lighting combined with soft daylight — clean even illumination, crisp catalogue look"},
    {k:"Ấm cúng tối giản",f:"only a few lamps switched ON at low warm-amber intensity, higher contrast with soft deep shadows for an intimate relaxing mood"},
    {k:"Studio đều",f:"even studio-style illumination — soft broad neutral light filling the whole room with no harsh shadows, every detail readable"}
  ];

  const diagramBoards = [
    {id:"presentation",name:"Presentation Board",desc:"Dàn trang kiến trúc hoàn chỉnh: phối cảnh chính, biểu đồ và layout chuyên nghiệp."},
    {id:"overall",name:"Overall A1",desc:"Bảng trình bày tổng thể A1 (3:4), phong cách tối giản, giữ nguyên thiết kế công trình."},
    {id:"layout",name:"Layout Competition",desc:"Bố cục competition: Massing, Exploded, Text, Map, Section, Render."},
    {id:"moodboard",name:"Interior Moodboard",desc:"Moodboard nội thất cao cấp: bảng vật liệu, phối cảnh và mặt bằng."},
    {id:"advanced",name:"Advanced Layout",desc:"Sơ đồ khối, mặt cắt, mặt đứng và diễn giải ý tưởng."}
  ];
  const diagramStyles=["Minimalist (Tối giản)","Technical Blueprint (Bản vẽ kỹ thuật)","Watercolor Sketch (Màu nước)","Photorealistic (Thực tế)","Diagrammatic (Sơ đồ khối)","Monochrome (Đen trắng)"];

  const syncModes = ["Đồng Bộ Render","Đồng Bộ F&B","Đồng Bộ Nhiếp Ảnh","Đồng Bộ Đa Góc Nhìn","Đồng Bộ Nhân Vật","Đồng Bộ Scene 3x3","Đồng Bộ Scene 4x4"];
  const editModes = ["Sửa Tổng Thể","Thay Thế Model","Thêm Đối Tượng","Đổi Vật Liệu","Ghi Chú","Ánh sáng đèn"];
  const utilities = [
    {id:"fnb_mockup",name:"Mockup Nhận Diện F&B",desc:"In logo/font/màu thương hiệu lên ly, túi, hộp, menu, đồng phục, biển hiệu."},
    {id:"fnb_logo",name:"AI Thiết Kế Logo",desc:"Từ tên thương hiệu + font + màu, AI thiết kế 4 phương án logo."},
    {id:"mood",name:"Tạo Mood Cho Render",desc:"Từ sketch, tạo 4 phiên bản mood ánh sáng (sáng, trưa, chiều, tối)."},
    {id:"map3d",name:"Google Map sang Phối Cảnh 3D",desc:"Ảnh chụp Google Map → phối cảnh 3D trên không."},
    {id:"insert",name:"Chèn công trình vào hiện trạng",desc:"Ghép ảnh công trình vào ảnh hiện trạng một cách chân thực."},
    {id:"tour",name:"Tham Quan Ảo",desc:"Từ ảnh render 3D, tạo các khung nhìn di chuyển camera."},
    {id:"furnish",name:"Ghép Nội Thất",desc:"Ghép ảnh đồ nội thất vào ảnh phòng trống."},
    {id:"floorcolor",name:"Đổ màu Floorplan",desc:"Tô màu & chất liệu cho bản vẽ mặt bằng đen trắng."},
    {id:"restyle",name:"Đổi Style Nội Thất",desc:"Giữ bố cục phòng gốc, đổi phong cách nội thất."}
  ];

  return {styleShot,phongCach,boiCanh,anhSang,toneMau,themDoiTuong,gocChupExt,
    phongChucNang,phongCachNoiThat,anhSangNoiThat,gocChupInt,loaiFnb,
    tyLe,soLuong,doPhanGiai,models,textModels,lightExt,lightInt,
    diagramBoards,diagramStyles,syncModes,editModes,utilities};
})();
