import { params, type DocumentProps } from "lumiose";

// Only /localisation/[lang] changes the language of the fixture document.
export default function Document(props: DocumentProps) {
  return (
    <html lang={params().lang ?? "en"}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {props.head}
      </head>
      <body>{props.body}</body>
    </html>
  );
}
