"""Capture the Tidal Nursery film camera from a built, self-contained HTML file."""
import argparse
import base64
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


DURATION = 15
PRESETS = {"proof": (960, 540, 15), "preview": (960, 540, 15), "final": (1920, 1080, 30)}
CAPTURE = """([time, mime]) => {
  window.dispatchEvent(new CustomEvent('hf-seek', {detail: {time}}));
  return document.querySelector('#sea').toDataURL(mime, .96).split(',')[1];
}"""


def frame(page, seconds, mime):
    return base64.b64decode(page.evaluate(CAPTURE, [seconds, mime]))


def proof(page, stage):
    times = [(2, "establishing"), (7, "facade"), (12, "departure")]
    frames = [frame(page, t, "image/png") for t, _ in times]
    if len(set(frames)) != len(times) or frames[0] != frame(page, times[0][0], "image/png"):
        raise RuntimeError("The film camera must produce distinct shots and repeat a previous frame exactly.")
    for (_, name), data in zip(times, frames):
        (stage / (name + ".png")).write_bytes(data)


def encode(page, output, fps, audio):
    command = ["ffmpeg", "-nostdin", "-loglevel", "error", "-f", "image2pipe",
               "-framerate", str(fps), "-c:v", "mjpeg", "-i", "pipe:0"]
    if audio:
        command += ["-i", str(audio), "-map", "0:v:0", "-map", "1:a:0",
                    "-af", "apad", "-c:a", "aac", "-b:a", "192k"]
    command += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p",
                "-t", str(DURATION), "-movflags", "+faststart", str(output)]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        try:
            for index in range(DURATION * fps):
                encoder.stdin.write(frame(page, index / fps, "image/jpeg"))
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError("FFmpeg failed to encode the film.")
        finally:
            if encoder.poll() is None:
                encoder.kill()


def check_video(output, width, height, fps, audio):
    data = subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(output)])
    streams = json.loads(data)["streams"]
    video = next(s for s in streams if s["codec_type"] == "video")
    actual = (video["width"], video["height"], int(video["nb_frames"]), video["codec_name"])
    if actual != (width, height, DURATION * fps, "h264") or abs(float(video["duration"]) - DURATION) > 1 / fps:
        raise RuntimeError(f"Unexpected video dimensions, frame count, codec or duration: {actual}")
    if audio and not any(s["codec_name"] == "aac" and abs(float(s["duration"]) - DURATION) <= .1 for s in streams):
        raise RuntimeError("The requested AAC soundtrack is missing or has the wrong duration.")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", str(output), "-f", "null", "-"], check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=PRESETS)
    parser.add_argument("--scene", type=Path, required=True, help="Offline HTML built from the example")
    parser.add_argument("--out", type=Path, required=True, help="Directory for proof stills or the named MP4")
    parser.add_argument("--audio", type=Path, help="Optional soundtrack starting at film time zero")
    parser.add_argument("--browser-channel", help="Use an installed Chrome or Edge, e.g. chrome or msedge")
    args = parser.parse_args()
    if not args.scene.is_file():
        parser.error(f"Build the example first. Missing HTML: {args.scene}")
    if args.audio and (args.mode == "proof" or not args.audio.is_file()):
        parser.error("--audio requires a readable file and a video mode.")
    width, height, fps = PRESETS[args.mode]
    args.out.mkdir(parents=True, exist_ok=True)
    errors = []
    with TemporaryDirectory(dir=args.out) as temp, sync_playwright() as pw:
        stage = Path(temp)
        with pw.chromium.launch(channel=args.browser_channel) as browser:
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1, offline=True)
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
            page.goto(args.scene.resolve().as_uri() + "?film")
            page.wait_for_selector('html[data-ready="true"]', state="attached", timeout=60000)
            if args.mode == "proof":
                proof(page, stage)
            if args.mode != "proof":
                movie = stage / (args.mode + ".mp4")
                encode(page, movie, fps, args.audio)
                check_video(movie, width, height, fps, args.audio)
        if errors:
            raise RuntimeError("\n".join(errors))
        for artifact in sorted(stage.iterdir()):
            print(artifact.replace(args.out / artifact.name))


if __name__ == "__main__":
    main()
