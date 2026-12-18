# BackgroundDebugger

A floating panel to try [React Bits](https://reactbits.dev) backgrounds and their settings in place. Development only: production always renders the children.

```jsx
<BackgroundDebugger enabled initial={{ id: 'silk', props: { color: '#5227ff' } }}>
  <Silk color='#5227ff' />
</BackgroundDebugger>
```

The parent needs `position: relative` and `isolation: isolate`: the background under test is drawn behind its content.

Run `npm run backgrounds:fetch` once. It downloads the backgrounds into `.background-lab/`, which git ignores, because the React Bits license does not allow redistributing the components. Restart `npm run dev` afterwards. Backgrounds that need a library the repo does not have are skipped.

`?bg=<id>` links to one background. `copy settings` copies the current id and props.
