export async function readImage() {
  if (!navigator.clipboard?.read) throw Error("请使用系统粘贴快捷键");
  for (const item of await navigator.clipboard.read()) {
    const type = item.types.find((t) =>
      ["image/png", "image/jpeg", "image/webp"].includes(t),
    );
    if (type)
      return new File(
        [await item.getType(type)],
        "粘贴图片." + type.split("/")[1],
        { type },
      );
  }
  throw Error("剪贴板中没有图片");
}
